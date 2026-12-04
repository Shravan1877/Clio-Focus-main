import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

// Opens focus.db once; every repo goes through this.
export function getDb() {
  if (!dbPromise) dbPromise = SQLite.openDatabaseAsync('focus.db');
  return dbPromise;
}

// Local midnight of the day `now` falls in ("today" = midnight → now).
export function midnight(now: number) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
