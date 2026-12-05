import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { v5 as uuidv5 } from 'uuid';
import { getBundledCatalog } from '../src/catalog';
import { PROJECT_NAMESPACE } from '../src/constants';
import type { Db } from '../src/store/db';
import { achievementId, grantId, loadoutId } from '../src/store/ids';
import { MIGRATIONS, migrate, SCHEMA_VERSION } from '../src/store/schema';
import { equip, EquipError, getKv, getLoadout, getOwnedIds, openStore, type StoreEnv } from '../src/store/store';
import { openNodeDb } from './nodeDb';

const catalog = getBundledCatalog();
const STARTERS = [
  'background_parking_lot_dusk', 'background_seabed', 'headwear_traffic_cone', 'outfit_inside_out_hoodie',
  'pet_pet_rock', 'prop_rubber_chicken', 'prop_suspicious_sandwich',
];

let clock = new Date('2026-12-01T10:00:00.000Z');
let idCounter = 0;
const opened: Db[] = [];
const tempDirs: string[] = [];

function env(db: Db, app = 'cliocus'): StoreEnv {
  return { db, app, now: () => clock, randomId: () => `00000000-0000-4000-8000-${String(++idCounter).padStart(12, '0')}` };
}
function memDb() {
  const db = openNodeDb();
  opened.push(db);
  return db;
}
afterEach(async () => {
  while (opened.length) await opened.pop()!.close().catch(() => {});
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true });
  clock = new Date('2026-12-01T10:00:00.000Z');
});

test('the namespace and deterministic ids never change', () => {
  // If this fails, PROJECT_NAMESPACE was changed: every saved grant would be orphaned.
  assert.equal(PROJECT_NAMESPACE, 'd46e442b-3acd-4314-99c6-6dd48ae54f1b');
  assert.equal(grantId('outfit_cardboard_knight'), uuidv5('cosmetic:outfit_cardboard_knight', PROJECT_NAMESPACE));
  assert.equal(achievementId('cliocus_streak_7'), uuidv5('achievement:cliocus_streak_7', PROJECT_NAMESPACE));
  assert.equal(grantId('outfit_cardboard_knight'), grantId('outfit_cardboard_knight'));
  assert.notEqual(grantId('outfit_cardboard_knight'), grantId('outfit_monk_robe'));
  assert.match(loadoutId(), /^[0-9a-f-]{36}$/);
});

test('migrations create every table and record schema_version; running again does nothing', async () => {
  const db = memDb();
  assert.equal(await migrate(db), SCHEMA_VERSION);
  assert.equal(await migrate(db), SCHEMA_VERSION);
  const tables = (await db.all<{ name: string }>("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")).map((t) => t.name);
  for (const t of ['achievements', 'catalog_cache', 'cosmetic_grants', 'kv', 'loadout']) assert.ok(tables.includes(t), t);
  assert.equal(await getKv(db, 'schema_version'), String(SCHEMA_VERSION));
  assert.deepEqual(
    MIGRATIONS.map((m) => m.version),
    MIGRATIONS.map((_, i) => i + 1),
    'migration versions go 1, 2, 3… with no gaps',
  );
});

test('first run: device_id, the 7 starter items (source starter), and Sea Bed equipped', async () => {
  const db = memDb();
  const session = await openStore(env(db), catalog);
  assert.match(session.deviceId, /^[0-9a-f-]{36}$/);
  assert.equal(await getKv(db, 'device_id'), session.deviceId);

  assert.deepEqual((await getOwnedIds(db)).sort(), STARTERS);
  const grants = await db.all<Record<string, unknown>>('SELECT * FROM cosmetic_grants');
  for (const g of grants) {
    assert.equal(g.id, grantId(g.cosmetic_id as string));
    assert.equal(g.source, 'starter');
    assert.equal(g.kind, 'cosmetic_grant');
    assert.equal(g.app, 'cliocus');
    assert.equal(g.device_id, session.deviceId);
    assert.equal(g.dirty, 1);
    assert.equal(g.deleted_at, null);
    assert.equal(g.created_at, '2026-12-01T10:00:00.000Z');
    assert.equal(g.updated_at, '2026-12-01T10:00:00.000Z');
    assert.match(g.local_date as string, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.deepEqual(await getLoadout(db), { background: 'background_seabed' });
  const loadoutRow = await db.get<Record<string, unknown>>('SELECT * FROM loadout');
  assert.equal(loadoutRow!.id, loadoutId());
  assert.equal(loadoutRow!.kind, 'loadout');
  assert.equal(loadoutRow!.dirty, 1);
});

test('repeat first run: no duplicates, same device, the equipped look is kept', async () => {
  const db = memDb();
  const e = env(db);
  const first = await openStore(e, catalog);
  await equip(e, first, catalog, 'headwear', 'headwear_traffic_cone');
  clock = new Date('2026-12-05T10:00:00.000Z');
  const second = await openStore(e, catalog);
  await openStore(e, catalog);

  assert.equal(second.deviceId, first.deviceId);
  assert.equal((await db.get<{ n: number }>('SELECT COUNT(*) AS n FROM cosmetic_grants'))!.n, 7);
  assert.equal((await db.get<{ n: number }>('SELECT COUNT(*) AS n FROM loadout'))!.n, 1);
  assert.deepEqual(await getLoadout(db), { background: 'background_seabed', headwear: 'headwear_traffic_cone' });
  // The original grant times are kept.
  const times = await db.all<{ acquired_at: string }>('SELECT DISTINCT acquired_at FROM cosmetic_grants');
  assert.deepEqual(times, [{ acquired_at: '2026-12-01T10:00:00.000Z' }]);
});

test('equip saves straight away and marks the look for sync', async () => {
  const db = memDb();
  const e = env(db);
  const s = await openStore(e, catalog);
  clock = new Date('2026-12-02T08:30:00.000Z');
  assert.deepEqual(await equip(e, s, catalog, 'prop', 'prop_rubber_chicken'), {
    background: 'background_seabed',
    prop: 'prop_rubber_chicken',
  });
  await equip(e, s, catalog, 'background', 'background_parking_lot_dusk');
  const row = await db.get<Record<string, unknown>>('SELECT * FROM loadout');
  assert.equal(row!.updated_at, '2026-12-02T08:30:00.000Z');
  assert.equal(row!.dirty, 1);
  assert.equal(row!.device_id, s.deviceId);
  assert.deepEqual(JSON.parse(row!.slots as string), { background: 'background_parking_lot_dusk', prop: 'prop_rubber_chicken' });
});

test('unequip takes a slot off; background can never be empty', async () => {
  const db = memDb();
  const e = env(db);
  const s = await openStore(e, catalog);
  await equip(e, s, catalog, 'pet', 'pet_pet_rock');
  assert.deepEqual(await equip(e, s, catalog, 'pet', null), { background: 'background_seabed' });
  await assert.rejects(equip(e, s, catalog, 'background', null), (err: EquipError) => err.reason === 'background_required');
  assert.deepEqual(await getLoadout(db), { background: 'background_seabed' });
});

test('equip refuses items not owned, unknown, or in the wrong slot, and changes nothing', async () => {
  const db = memDb();
  const e = env(db);
  const s = await openStore(e, catalog);
  const reason = (slot: Parameters<typeof equip>[3], id: string) =>
    equip(e, s, catalog, slot, id).then(
      () => 'ok',
      (err: EquipError) => err.reason,
    );
  assert.equal(await reason('outfit', 'outfit_cardboard_knight'), 'not_owned');
  assert.equal(await reason('headwear', 'headwear_from_the_future'), 'unknown_item');
  assert.equal(await reason('prop', 'headwear_traffic_cone'), 'wrong_slot');
  assert.deepEqual(await getLoadout(db), { background: 'background_seabed' });
});

test('restart: owned items and the equipped look survive closing and reopening the database', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'clio-cosmetics-'));
  tempDirs.push(dir);
  const file = join(dir, 'clio_cosmetics.db');

  const db1 = openNodeDb(file);
  const s1 = await openStore(env(db1), catalog);
  await equip(env(db1), s1, catalog, 'outfit', 'outfit_inside_out_hoodie');
  await equip(env(db1), s1, catalog, 'pet', 'pet_pet_rock');
  await db1.close();

  const db2 = openNodeDb(file);
  opened.push(db2);
  const s2 = await openStore(env(db2), catalog);
  assert.equal(s2.deviceId, s1.deviceId);
  assert.deepEqual(await getLoadout(db2), { background: 'background_seabed', outfit: 'outfit_inside_out_hoodie', pet: 'pet_pet_rock' });
  assert.deepEqual((await getOwnedIds(db2)).sort(), STARTERS);
});

test('owned items the catalog no longer knows are kept, never dropped', async () => {
  const db = memDb();
  const e = env(db);
  await openStore(e, catalog);
  await db.run(
    `INSERT INTO cosmetic_grants (id, app, kind, created_at, updated_at, deleted_at, device_id, dirty, cosmetic_id, source, acquired_at, local_date)
     VALUES ('x', 'chat', 'cosmetic_grant', 'a', 'a', NULL, 'd', 0, 'headwear_from_the_future', 'server', 'a', '2026-12-01')`,
  );
  await openStore(e, catalog);
  assert.ok((await getOwnedIds(db)).includes('headwear_from_the_future'));
});

test('local date follows the user\'s midnight, while stored times stay UTC', async () => {
  const before = process.env.TZ;
  process.env.TZ = 'Asia/Kolkata'; // UTC+5:30
  try {
    const db = memDb();
    clock = new Date('2026-12-01T20:00:00.000Z'); // 01:30 on 2 Dec in India
    await openStore(env(db), catalog);
    const g = await db.get<{ acquired_at: string; local_date: string }>('SELECT acquired_at, local_date FROM cosmetic_grants LIMIT 1');
    assert.equal(g!.acquired_at, '2026-12-01T20:00:00.000Z');
    assert.equal(g!.local_date, '2026-12-02');

    process.env.TZ = 'UTC'; // the same moment is still 1 Dec in London
    const db2 = memDb();
    await openStore(env(db2), catalog);
    const g2 = await db2.get<{ local_date: string }>('SELECT local_date FROM cosmetic_grants LIMIT 1');
    assert.equal(g2!.local_date, '2026-12-01');
  } finally {
    process.env.TZ = before;
  }
});

test('the kit never deletes rows for real', () => {
  const dir = join(__dirname, '..', 'src');
  const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.tsx?$/.test(f));
  for (const f of files) {
    assert.doesNotMatch(readFileSync(join(dir, f), 'utf8'), /\bDELETE\s+FROM\b/i, `${f} deletes rows; set deleted_at instead`);
  }
});

test('a failed transaction leaves nothing behind', async () => {
  const db = memDb();
  await migrate(db);
  await assert.rejects(
    db.transaction(async (tx) => {
      await tx.run("INSERT INTO kv (key, value) VALUES ('half', 'done')");
      throw new Error('boom');
    }),
  );
  assert.equal(await getKv(db, 'half'), null);
});
