// Node's built-in SQLite behind the kit's database interface, for tests.
import { DatabaseSync } from 'node:sqlite';
import { createDb, type Db, type SqlValue } from '../src/store/db';

const plain = <T>(row: unknown) => (row ? ({ ...(row as object) } as T) : null);

/** ':memory:' or a file path (to test restarts). */
export function openNodeDb(path = ':memory:'): Db {
  const db = new DatabaseSync(path);
  return createDb({
    exec: async (sql) => {
      db.exec(sql);
    },
    run: async (sql, params: SqlValue[] = []) => {
      db.prepare(sql).run(...params);
    },
    get: async <T>(sql: string, params: SqlValue[] = []) => plain<T>(db.prepare(sql).get(...params)),
    all: async <T>(sql: string, params: SqlValue[] = []) => db.prepare(sql).all(...params).map((r) => plain<T>(r)!),
    close: async () => db.close(),
  });
}
