// Owned items and the equipped look, saved on the phone (CLAUDE.md section 7).

import type { CatalogIndex } from '../catalog';
import type { Loadout, Slot } from '../catalog/types';
import type { Db, Sql } from './db';
import { grantId, loadoutId } from './ids';
import { migrate } from './schema';
import { localDate, utc } from './time';

export interface StoreEnv {
  db: Db;
  /** Which app is writing: 'cliocus' or 'chat'. */
  app: string;
  now: () => Date;
  /** Makes a random UUID (only used once, for device_id). */
  randomId: () => string;
}

export interface Session {
  deviceId: string;
}

export interface GrantRow {
  id: string;
  cosmetic_id: string;
  source: string;
  acquired_at: string;
}

export async function getKv(db: Sql, key: string): Promise<string | null> {
  return (await db.get<{ value: string }>('SELECT value FROM kv WHERE key = ?', [key]))?.value ?? null;
}

export async function setKv(db: Sql, key: string, value: string): Promise<void> {
  await db.run('INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)', [key, value]);
}

/**
 * Runs on every start. The first time: creates device_id, grants the starter items
 * (source "starter") and equips default_loadout. Running it again changes nothing, except
 * granting starter items a newer catalog added.
 */
export async function openStore(env: StoreEnv, catalog: CatalogIndex): Promise<Session> {
  await migrate(env.db);
  return env.db.transaction(async (tx) => {
    let deviceId = await getKv(tx, 'device_id');
    if (!deviceId) {
      deviceId = env.randomId();
      await setKv(tx, 'device_id', deviceId);
      await setKv(tx, 'first_run_at', utc(env.now()));
    }

    for (const item of catalog.starters) {
      await insertGrant(tx, env, deviceId, item.id, 'starter');
    }

    const hasLoadout = await tx.get('SELECT id FROM loadout WHERE id = ?', [loadoutId()]);
    if (!hasLoadout) {
      const now = utc(env.now());
      await tx.run(
        `INSERT INTO loadout (id, app, kind, created_at, updated_at, deleted_at, device_id, dirty, slots)
         VALUES (?, ?, 'loadout', ?, ?, NULL, ?, 1, ?)`,
        [loadoutId(), env.app, now, now, deviceId, JSON.stringify(catalog.catalog.default_loadout)],
      );
    }
    return { deviceId };
  });
}

/** Saves a grant once. Returns true if it's new, false if the item was already owned. */
export async function insertGrant(tx: Sql, env: StoreEnv, deviceId: string, cosmeticId: string, source: string): Promise<boolean> {
  const id = grantId(cosmeticId);
  if (await tx.get('SELECT id FROM cosmetic_grants WHERE id = ?', [id])) return false;
  const d = env.now();
  await tx.run(
    `INSERT INTO cosmetic_grants
       (id, app, kind, created_at, updated_at, deleted_at, device_id, dirty, cosmetic_id, source, acquired_at, local_date)
     VALUES (?, ?, 'cosmetic_grant', ?, ?, NULL, ?, 1, ?, ?, ?, ?)`,
    [id, env.app, utc(d), utc(d), deviceId, cosmeticId, source, utc(d), localDate(d)],
  );
  return true;
}

/** Every owned item id, oldest first. Includes ids the current catalog doesn't know yet. */
export async function getOwnedIds(db: Sql): Promise<string[]> {
  const rows = await db.all<{ cosmetic_id: string }>(
    'SELECT cosmetic_id FROM cosmetic_grants WHERE deleted_at IS NULL ORDER BY acquired_at, cosmetic_id',
  );
  return rows.map((r) => r.cosmetic_id);
}

export async function getLoadout(db: Sql): Promise<Loadout> {
  const row = await db.get<{ slots: string }>('SELECT slots FROM loadout WHERE id = ? AND deleted_at IS NULL', [loadoutId()]);
  return row ? (JSON.parse(row.slots) as Loadout) : {};
}

/** The last live catalog saved on the phone, if any. */
export async function loadCatalogCache(db: Sql): Promise<{ version: number; json: string } | null> {
  const row = await db.get<{ catalog_version: number; json: string }>('SELECT catalog_version, json FROM catalog_cache WHERE id = 1');
  return row ? { version: row.catalog_version, json: row.json } : null;
}

export async function saveCatalogCache(db: Sql, version: number, json: string, now: Date): Promise<void> {
  await db.run('INSERT OR REPLACE INTO catalog_cache (id, catalog_version, json, saved_at) VALUES (1, ?, ?, ?)', [version, json, utc(now)]);
}

export class EquipError extends Error {
  constructor(
    public reason: 'unknown_item' | 'wrong_slot' | 'not_owned' | 'background_required',
    message: string,
  ) {
    super(message);
    this.name = 'EquipError';
  }
}

/**
 * Puts an owned item on (or takes a slot off with null) and saves straight away.
 * Background can't be empty. Throws EquipError if the change isn't allowed.
 */
export async function equip(env: StoreEnv, session: Session, catalog: CatalogIndex, slot: Slot, id: string | null): Promise<Loadout> {
  return env.db.transaction(async (tx) => {
    if (id === null) {
      if (slot === 'background') throw new EquipError('background_required', 'Clio always has a background');
    } else {
      const item = catalog.byId.get(id);
      if (!item) throw new EquipError('unknown_item', `unknown item "${id}"`);
      if (item.slot !== slot) throw new EquipError('wrong_slot', `"${id}" is a ${item.slot}, not a ${slot}`);
      if (!(await tx.get('SELECT id FROM cosmetic_grants WHERE id = ? AND deleted_at IS NULL', [grantId(id)]))) {
        throw new EquipError('not_owned', `"${id}" isn't owned`);
      }
    }

    const loadout = await getLoadout(tx);
    if ((loadout[slot] ?? null) === id) return loadout; // nothing changed
    const next: Loadout = { ...loadout };
    if (id === null) delete next[slot];
    else next[slot] = id;

    await tx.run('UPDATE loadout SET slots = ?, updated_at = ?, device_id = ?, app = ?, dirty = 1 WHERE id = ?', [
      JSON.stringify(next),
      utc(env.now()),
      session.deviceId,
      env.app,
      loadoutId(),
    ]);
    return next;
  });
}
