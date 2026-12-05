// Checks the uploaded catalog and art the way a phone uses them, from this computer:
// starts the kit with an empty database, fetches the live catalog, earns items and
// downloads their art with SHA-256 checks. Uses the public URL only (no keys).
//
//   npm run check-online            → the live folder, v1/
//   npm run check-online -- --test  → the test folder (expects the online-only test star)

import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { getLottie, getSvg } from '../src/assets/art';
import { getBundledCatalog } from '../src/catalog';
import { createCosmetics } from '../src/runtime/core';
import { openNodeDb } from '../test/nodeDb';

const ROOT = resolve(__dirname, '..');
const TEST = process.argv.includes('--test');

async function main() {
  if (existsSync(join(ROOT, '.env'))) process.loadEnvFile(join(ROOT, '.env'));
  const project = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  if (!project) throw new Error('SUPABASE_URL missing from .env');
  const base = `${project}/storage/v1/object/public/${process.env.SUPABASE_BUCKET ?? 'cosmetics'}/${TEST ? 'test' : 'v1'}`;

  const cache = new Map<string, Uint8Array>();
  const kit = createCosmetics({
    openDb: async () => openNodeDb(),
    randomId: () => crypto.randomUUID(),
    remote: {
      async fetchBytes(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return new Uint8Array(await res.arrayBuffer());
      },
      sha256: async (b) => createHash('sha256').update(b).digest('hex'),
      cache: { read: async (n) => cache.get(n) ?? null, write: async (n, b) => void cache.set(n, b) },
    },
  });

  await kit.init({ app: 'cliocus', storageBaseUrl: base });
  await kit.syncOnline();
  const catalog = kit.getState().catalog.catalog;
  console.log(`\n${base}\n  catalog v${catalog.catalog_version} (bundled is v${getBundledCatalog().catalog.catalog_version}), ${catalog.items.length} items`);

  // Earn every item that has art, then download it all.
  const text = { title: 'check', description: 'check-online' };
  for (const item of catalog.items) if (item.unlock && item.hash) await kit.reportAchievement(item.unlock, text);
  const report = await kit.syncOnline();
  const all = await kit.syncOnline(); // anything left after the grant-triggered runs
  const failed = [...new Set([...report.failed, ...all.failed])];

  const owned = kit.getState().owned.filter((i) => i.hash);
  const drawable = owned.filter((i) => (i.format === 'svg' ? getSvg(i.file) : getLottie(i.file)));
  console.log(`  ${drawable.length} of ${owned.length} owned items have art ready (downloads checked against SHA-256)`);
  if (failed.length) console.log(`  ✗ failed: ${failed.join(', ')}`);
  if (TEST) {
    const star = kit.getState().owned.find((i) => i.id === 'prop_test_star');
    console.log(`  ${star && getSvg(star.file) ? '✓' : '✗'} online-only test item prop_test_star earned and downloaded`);
  }
  await kit.close();
  const ok = failed.length === 0 && drawable.length === owned.length;
  console.log(ok ? '\nAll good.\n' : '\nProblems found.\n');
  process.exit(ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
