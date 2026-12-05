// Tables and the migration runner (CLAUDE.md section 7, SYNC-SPEC.md section 2).
//
// Every synced record has: id, app, kind, created_at, updated_at, deleted_at, device_id, dirty.
// Rows are never deleted for real (deleted_at is set instead). Times are UTC ISO strings;
// events also keep the user's local date (local_date), because "today" follows local midnight.
//
// To change the schema: add a migration at the end with the next version. Never edit one
// that has shipped.

import type { Db } from './db';

const RECORD = `
  id TEXT PRIMARY KEY NOT NULL,
  app TEXT NOT NULL,
  kind TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT,
  device_id TEXT NOT NULL,
  dirty INTEGER NOT NULL DEFAULT 1`;

export interface Migration {
  version: number;
  sql: string;
}

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    sql: `
      CREATE TABLE cosmetic_grants (${RECORD},
        cosmetic_id TEXT NOT NULL UNIQUE,
        source TEXT NOT NULL,          -- achievement key, 'starter' or 'server'
        acquired_at TEXT NOT NULL,
        local_date TEXT NOT NULL
      );
      CREATE TABLE achievements (${RECORD},
        key TEXT NOT NULL UNIQUE,
        title TEXT,
        description TEXT,
        earned_at TEXT NOT NULL,
        local_date TEXT NOT NULL
      );
      CREATE TABLE loadout (${RECORD},
        slots TEXT NOT NULL            -- JSON: { "background": "...", "headwear": "..." }
      );
      CREATE TABLE catalog_cache (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        catalog_version INTEGER NOT NULL,
        json TEXT NOT NULL,
        saved_at TEXT NOT NULL
      );
    `,
  },
  {
    // Unlock reveals not shown yet on this phone. Local only (each phone shows its own
    // reveal), so it isn't a synced record. Rows are marked shown, never removed.
    version: 2,
    sql: `
      CREATE TABLE reveal_queue (
        grant_id TEXT PRIMARY KEY NOT NULL,
        cosmetic_id TEXT NOT NULL,
        title TEXT,
        description TEXT,
        queued_at TEXT NOT NULL,
        shown_at TEXT
      );
    `,
  },
];

export const SCHEMA_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

/** Brings the database up to SCHEMA_VERSION. Safe to run on every start. */
export async function migrate(db: Db): Promise<number> {
  await db.exec('CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY NOT NULL, value TEXT)');
  const row = await db.get<{ value: string }>("SELECT value FROM kv WHERE key = 'schema_version'");
  let current = row ? Number(row.value) : 0;

  for (const m of MIGRATIONS) {
    if (m.version <= current) continue;
    await db.transaction(async (tx) => {
      await tx.exec(m.sql);
      await tx.run("INSERT OR REPLACE INTO kv (key, value) VALUES ('schema_version', ?)", [String(m.version)]);
    });
    current = m.version;
  }
  // A newer app may have moved the schema further. Its changes only ever add, so carry on.
  return current;
}
