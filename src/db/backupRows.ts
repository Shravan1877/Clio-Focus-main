// The SQL half of export and import (CLAUDE.md 14, 14.T), kept apart from the file picker and share sheet so it can
// run on a real SQLite database in tests. Rows are version 3's shape (parseBackup turns older files into it).
import { BACKUP_TABLE_NAMES, BACKUP_TABLES, BackupRows, Row } from '../core/backup';

type Db = {
  getAllAsync<T>(sql: string, ...params: unknown[]): Promise<T[]>;
  runAsync(sql: string, ...params: any[]): Promise<unknown>; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export async function readRows(db: Db): Promise<BackupRows> {
  const rows = {} as BackupRows;
  for (const table of BACKUP_TABLE_NAMES) rows[table] = await db.getAllAsync<Row>(`SELECT * FROM ${table}`);
  return rows;
}

// Replaces the 7 tables' rows with the file's (ids kept). Run inside a transaction: the caller rolls back on a throw.
export async function writeRows(db: Db, data: BackupRows): Promise<void> {
  // children first, parents last (foreign keys are on)
  for (const table of ['leaves', 'sessions', 'goals', 'tasks', 'settings', 'streak_events', 'achievements'] as const) {
    await db.runAsync(`DELETE FROM ${table}`);
  }
  for (const table of ['tasks', 'sessions', 'leaves', 'goals', 'settings', 'streak_events', 'achievements'] as const) {
    for (const row of data[table]) {
      const cols = BACKUP_TABLES[table].filter((c) => c in row);
      await db.runAsync(
        `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
        ...cols.map((c) => row[c]),
      );
    }
  }
  // "just focus" (id 1) always exists (migration 1)
  await db.runAsync("INSERT OR IGNORE INTO tasks (id, title, created_at, updated_at) VALUES (1, 'general', 0, 0)");
}
