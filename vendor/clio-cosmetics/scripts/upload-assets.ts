// Uploads the catalog and the non-starter art to Supabase Storage (CLAUDE.md section 6).
// Needs .env at the repo root (never committed):
//   SUPABASE_URL=https://<project>.supabase.co
//   SUPABASE_SECRET_KEY=sb_secret_...
//   SUPABASE_BUCKET=cosmetics
//
//   npm run upload-assets            → the live folder, v1/
//   npm run upload-assets -- --test  → test/: the same, plus an online-only test item
//   add --dry-run to see what would be uploaded
//
// Art goes up first and catalog.json last, so the catalog never points at missing art.
// Starter art isn't uploaded: it ships inside every app.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import type { Catalog, CatalogItem } from '../src/catalog/types';
import { validateCatalog } from '../src/catalog/validate';

const ROOT = resolve(__dirname, '..');
const args = new Set(process.argv.slice(2));
const TEST = args.has('--test');
const DRY = args.has('--dry-run');
const FOLDER = TEST ? 'test' : 'v1';

const sha256 = (b: Buffer) => createHash('sha256').update(b).digest('hex');

function env(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing ${name}. Put it in .env at the repo root (see the top of this script).`);
    process.exit(1);
  }
  return v;
}

/** An extra item that exists only in the test folder's catalog, to check online-only items. */
function testItem(): { item: CatalogItem; path: string } {
  const path = join(ROOT, 'test', 'fixtures', 'prop_test_star.svg');
  return {
    path,
    item: {
      id: 'prop_test_star', name: 'Test Star (online only)', slot: 'prop', format: 'svg', file: 'prop_test_star.svg',
      back_file: null, x: 520, y: 300, back_x: null, back_y: null, w: 90, h: 90, back_w: null, back_h: null,
      motion: 'none', rarity: 'common', tier_required: 'free', bundled: false, app: 'cliocus',
      unlock: 'cliocus_test_remote', hash: sha256(readFileSync(path)), back_hash: null,
    },
  };
}

async function main() {
  if (existsSync(join(ROOT, '.env'))) process.loadEnvFile(join(ROOT, '.env'));
  const url = env('SUPABASE_URL').replace(/\/+$/, '');
  const bucket = env('SUPABASE_BUCKET');
  const supabase = createClient(url, env('SUPABASE_SECRET_KEY'), { auth: { persistSession: false } });

  const catalog = JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8')) as Catalog;
  const uploads: { path: string; local: string; type: string; cache: string }[] = [];
  const problems: string[] = [];

  for (const item of catalog.items) {
    if (item.bundled) continue;
    for (const [file, hash] of [[item.file, item.hash], [item.back_file, item.back_hash]] as const) {
      if (!file || !hash) continue; // art not made yet
      const local = join(ROOT, 'art', item.slot, file);
      if (!existsSync(local)) problems.push(`${file}: missing from art/${item.slot}/`);
      else if (sha256(readFileSync(local)) !== hash) problems.push(`${file}: changed since build-catalog (run npm run build-catalog)`);
      else uploads.push({ path: `${FOLDER}/${file}`, local, type: file.endsWith('.svg') ? 'image/svg+xml' : 'application/zip', cache: '3600' });
    }
  }

  if (TEST) {
    const t = testItem();
    catalog.items.push(t.item);
    catalog.catalog_version += 1; // newer than the bundled copy, so phones adopt it
    uploads.push({ path: `${FOLDER}/${t.item.file}`, local: t.path, type: 'image/svg+xml', cache: '3600' });
  }

  problems.push(...validateCatalog(catalog));
  if (problems.length) {
    console.error(`\nupload-assets stopped, nothing uploaded:\n${problems.map((p) => `  ✗ ${p}`).join('\n')}\n`);
    process.exit(1);
  }

  const catalogBytes = Buffer.from(JSON.stringify(catalog, null, 2) + '\n');
  console.log(`\nUploading to ${bucket}/${FOLDER}/: ${uploads.length} art files, then catalog.json (v${catalog.catalog_version})${DRY ? ' [dry run]' : ''}`);
  if (DRY) {
    uploads.forEach((u) => console.log(`  ${u.path}`));
    return;
  }

  let done = 0;
  for (const u of uploads) {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(u.path, readFileSync(u.local), { upsert: true, contentType: u.type, cacheControl: u.cache });
    if (error) {
      console.error(`  ✗ ${u.path}: ${error.message}\nStopped before uploading catalog.json.`);
      process.exit(1);
    }
    done++;
  }
  // A short cache for the catalog, so phones see a new version within a minute.
  const { error } = await supabase.storage
    .from(bucket)
    .upload(`${FOLDER}/catalog.json`, catalogBytes, { upsert: true, contentType: 'application/json', cacheControl: '60' });
  if (error) {
    console.error(`  ✗ catalog.json: ${error.message}`);
    process.exit(1);
  }

  // Check it's really public, the way a phone will read it.
  const publicBase = `${url}/storage/v1/object/public/${bucket}/${FOLDER}`;
  const res = await fetch(`${publicBase}/catalog.json?t=${Date.now()}`);
  const live = res.ok ? ((await res.json()) as Catalog) : null;
  console.log(`  ✓ ${done} art files and catalog.json uploaded`);
  console.log(`  ${live?.catalog_version === catalog.catalog_version ? '✓' : '✗'} public catalog.json reads back as v${live?.catalog_version ?? '?'}`);
  console.log(`\nApps use this storageBaseUrl:\n  ${publicBase}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
