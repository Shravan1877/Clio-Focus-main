// Phase 6: the live catalog and downloaded art, against a pretend server.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { forgetArtForTests, getLottie, getSvg } from '../src/assets/art';
import type { RemoteDeps } from '../src/assets/remote';
import { getBundledCatalog } from '../src/catalog';
import type { Catalog, CatalogItem } from '../src/catalog/types';
import { createCosmetics, type Cosmetics } from '../src/runtime/core';
import { openNodeDb } from './nodeDb';

const ROOT = join(__dirname, '..');
const BASE = 'https://storage.example/cosmetics/v1';
const sha = (b: Uint8Array) => createHash('sha256').update(b).digest('hex');
const text = { title: 'T', description: 'D' };

const STAR = new Uint8Array(readFileSync(join(__dirname, 'fixtures', 'prop_test_star.svg')));
const STAR_ITEM: CatalogItem = {
  id: 'prop_test_star', name: 'Test Star (online only)', slot: 'prop', format: 'svg', file: 'prop_test_star.svg',
  back_file: null, x: 520, y: 300, back_x: null, back_y: null, w: 90, h: 90, back_w: null, back_h: null,
  motion: 'none', rarity: 'common', tier_required: 'free', bundled: false, app: 'cliocus',
  unlock: 'cliocus_test_remote', hash: sha(STAR), back_hash: null,
};

/** The live catalog: the bundled one, one version newer, plus the test star. */
function liveCatalog(change?: (c: Catalog) => void): Catalog {
  const c = JSON.parse(JSON.stringify(getBundledCatalog().catalog)) as Catalog;
  c.catalog_version += 1;
  c.items.push({ ...STAR_ITEM });
  change?.(c);
  return c;
}

/** A pretend Supabase Storage folder. */
function server(catalog: Catalog | null) {
  const files = new Map<string, Uint8Array>();
  if (catalog) files.set('catalog.json', new TextEncoder().encode(JSON.stringify(catalog)));
  files.set('prop_test_star.svg', STAR);
  for (const item of getBundledCatalog().catalog.items) {
    if (item.bundled || !item.hash) continue;
    files.set(item.file, new Uint8Array(readFileSync(join(ROOT, 'art', item.slot, item.file))));
  }
  return { files, requests: [] as string[], offline: false };
}

const caches: Map<string, Uint8Array>[] = [];
function deps(srv: ReturnType<typeof server>, cache = new Map<string, Uint8Array>()): RemoteDeps {
  caches.push(cache);
  return {
    async fetchBytes(url) {
      if (srv.offline) throw new Error('offline');
      const name = url.slice(BASE.length + 1).split('?')[0];
      srv.requests.push(name);
      const bytes = srv.files.get(name);
      if (!bytes) throw new Error('HTTP 404');
      return bytes;
    },
    sha256: async (b) => sha(b),
    cache: {
      read: async (name) => cache.get(name) ?? null,
      write: async (name, b) => void cache.set(name, b),
    },
  };
}

const running: Cosmetics[] = [];
const dirs: string[] = [];
function dbFile() {
  const dir = mkdtempSync(join(tmpdir(), 'clio-remote-'));
  dirs.push(dir);
  return join(dir, 'db');
}
async function start(remote: RemoteDeps, file?: string) {
  let n = 0;
  const c = createCosmetics({ openDb: async () => openNodeDb(file), randomId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`, remote });
  running.push(c);
  await c.init({ app: 'cliocus', storageBaseUrl: BASE + '/' });
  return c;
}

afterEach(async () => {
  while (running.length) await running.pop()!.close();
  while (dirs.length) rmSync(dirs.pop()!, { recursive: true, force: true });
  forgetArtForTests('prop_test_star.svg');
  forgetArtForTests('outfit_cardboard_knight.svg');
  forgetArtForTests('background_night_sky.lottie');
});

test('done-when: an item only in the live catalog appears, is earned, and its art downloads', async () => {
  const srv = server(liveCatalog());
  const c = await start(deps(srv));
  await c.syncOnline(); // (start-up already ran one in the background)
  assert.equal(c.getState().catalog.catalog.catalog_version, getBundledCatalog().catalog.catalog_version + 1);
  assert.ok(c.getState().catalog.byId.has('prop_test_star'), 'new item known with no rebuild');
  assert.equal(c.getState().catalog.byUnlock.get('cliocus_test_remote')?.id, 'prop_test_star');

  assert.equal(getSvg('prop_test_star.svg'), null);
  assert.equal((await c.reportAchievement('cliocus_test_remote', text)).status, 'granted');
  await c.syncOnline(); // (the grant also started one by itself)
  assert.match(getSvg('prop_test_star.svg')!, /<svg/);
});

test('done-when: after the first download it still shows offline (airplane mode), across a restart', async () => {
  const file = dbFile();
  const srv = server(liveCatalog());
  const cache = new Map<string, Uint8Array>();
  const c = await start(deps(srv, cache), file);
  await c.syncOnline();
  await c.reportAchievement('cliocus_test_remote', text);
  await c.syncOnline();
  await c.close();
  forgetArtForTests('prop_test_star.svg'); // as if the app was closed

  srv.offline = true;
  const again = await start(deps(srv, cache), file);
  assert.ok(again.getState().catalog.byId.has('prop_test_star'), 'saved live catalog used offline');
  assert.ok(again.getState().owned.some((i) => i.id === 'prop_test_star'));
  assert.match(getSvg('prop_test_star.svg')!, /<svg/, 'art comes from the phone cache');
  const report = await again.syncOnline();
  assert.equal(report.adoptedCatalog, null);
  assert.deepEqual(report.failed, []);
});

test('only art for owned items is downloaded', async () => {
  const srv = server(liveCatalog());
  const c = await start(deps(srv));
  await c.syncOnline();
  assert.deepEqual(srv.requests.filter((r) => r !== 'catalog.json'), [], 'starters are bundled; nothing else owned');
  await c.reportAchievement('cliocus_streak_7', text);
  await c.syncOnline();
  assert.deepEqual(srv.requests.filter((r) => r !== 'catalog.json'), ['outfit_cardboard_knight.svg']);
});

test('a file whose SHA-256 doesn\'t match is thrown away and retried later', async () => {
  const srv = server(liveCatalog());
  const cache = new Map<string, Uint8Array>();
  srv.files.set('prop_test_star.svg', new TextEncoder().encode('<svg>tampered</svg>'));
  const c = await start(deps(srv, cache));
  await c.syncOnline();
  await c.reportAchievement('cliocus_test_remote', text);
  const bad = await c.syncOnline();
  assert.deepEqual(bad.failed, ['prop_test_star.svg']);
  assert.equal(getSvg('prop_test_star.svg'), null, 'never drawn');
  assert.equal(cache.size, 0, 'never cached');

  srv.files.set('prop_test_star.svg', STAR); // fixed on the server
  const good = await c.syncOnline();
  assert.deepEqual(good.downloaded, ['prop_test_star.svg']);
});

test('a failed download (offline) is retried on the next sync', async () => {
  const srv = server(liveCatalog());
  const c = await start(deps(srv));
  await c.syncOnline();
  await c.reportAchievement('cliocus_streak_7', text);
  srv.offline = true;
  assert.deepEqual((await c.syncOnline()).failed, ['outfit_cardboard_knight.svg']);
  srv.offline = false;
  assert.deepEqual((await c.syncOnline()).downloaded, ['outfit_cardboard_knight.svg']);
});

test('backgrounds download as .lottie and play from the animation inside', async () => {
  const srv = server(liveCatalog());
  const c = await start(deps(srv));
  await c.reportAchievement('chat_mode_deep_emotional', text); // Night Sky
  await c.syncOnline();
  const anim = getLottie('background_night_sky.lottie') as { w: number; h: number } | null;
  assert.equal(anim?.w, 700);
  assert.equal(anim?.h, 700);
});

test('an older, equal or broken live catalog is ignored', async () => {
  for (const live of [
    liveCatalog((c) => (c.catalog_version -= 1)),
    liveCatalog((c) => (c.catalog_version -= 2)),
    liveCatalog((c) => c.items.push({ ...c.items[0] })), // duplicate id
  ]) {
    const c = await start(deps(server(live)));
    assert.equal((await c.syncOnline()).adoptedCatalog, null);
    assert.equal(c.getState().catalog.byId.has('prop_test_star'), false);
    await c.close();
  }
});

test('an owned item the catalog doesn\'t know yet is kept, hidden, then shown once the catalog has it', async () => {
  const srv = server(liveCatalog());
  srv.offline = true;
  const c = await start(deps(srv));
  // e.g. granted by the chat server on another phone, synced here before this app knew the item
  await (await c.db()).run(
    `INSERT INTO cosmetic_grants (id, app, kind, created_at, updated_at, deleted_at, device_id, dirty, cosmetic_id, source, acquired_at, local_date)
     VALUES ('g', 'chat', 'cosmetic_grant', 'a', 'a', NULL, 'd', 0, 'prop_test_star', 'server', 'a', '2026-12-01')`,
  );
  await c.syncOnline();
  assert.equal(c.getState().owned.some((i) => i.id === 'prop_test_star'), false, 'hidden while unknown');
  assert.ok(c.getState().ownedIds.has('prop_test_star'), 'but kept');

  srv.offline = false;
  await c.syncOnline();
  assert.ok(c.getState().owned.some((i) => i.id === 'prop_test_star'), 'shown once the catalog knows it');
  assert.match(getSvg('prop_test_star.svg')!, /<svg/);
});

test('a live catalog can add starter items, granted on adoption', async () => {
  const srv = server(liveCatalog((c) => {
    const star = c.items.find((i) => i.id === 'prop_test_star')!;
    star.unlock = null;
    star.bundled = true;
  }));
  const c = await start(deps(srv));
  await c.syncOnline();
  assert.ok(c.getState().ownedIds.has('prop_test_star'));
});
