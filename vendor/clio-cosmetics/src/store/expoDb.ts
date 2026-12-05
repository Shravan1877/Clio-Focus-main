// The phone's database: expo-sqlite.
import { openDatabaseAsync } from 'expo-sqlite';
import { createDb, type Db } from './db';

export const DB_NAME = 'clio_cosmetics.db';

export async function openPhoneDb(name = DB_NAME): Promise<Db> {
  const db = await openDatabaseAsync(name);
  return createDb({
    exec: (sql) => db.execAsync(sql),
    run: async (sql, params = []) => {
      await db.runAsync(sql, params);
    },
    get: (sql, params = []) => db.getFirstAsync(sql, params),
    all: (sql, params = []) => db.getAllAsync(sql, params),
    close: () => db.closeAsync(),
  });
}
