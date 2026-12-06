// Tests only: a real SQLite database (Node's built-in node:sqlite, in memory) behind the same async API the repos
// use from expo-sqlite, so migrations and repo SQL run for real in jest. Never imported by the app.
type Stmt = { get(...a: unknown[]): unknown; all(...a: unknown[]): unknown[]; run(...a: unknown[]): { lastInsertRowid: number | bigint; changes: number | bigint } };
type Sync = { exec(sql: string): void; prepare(sql: string): Stmt; close(): void };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (path: string) => Sync };

const args = (a: unknown[]) => (a.length === 1 && Array.isArray(a[0]) ? a[0] : a);
// node:sqlite rows have a null prototype; give them a plain one so toEqual compares them like expo-sqlite rows
const plain = <T>(r: unknown) => (r ? { ...(r as object) } as T : null);

export function nodeDb() {
  const d = new DatabaseSync(':memory:');
  let depth = 0;
  return {
    raw: d,
    execAsync: async (sql: string) => { d.exec(sql); },
    getFirstAsync: async <T>(sql: string, ...a: unknown[]) => plain<T>(d.prepare(sql).get(...args(a))),
    getAllAsync: async <T>(sql: string, ...a: unknown[]) => d.prepare(sql).all(...args(a)).map((r) => plain<T>(r) as T),
    runAsync: async (sql: string, ...a: unknown[]) => {
      const r = d.prepare(sql).run(...args(a));
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    withTransactionAsync: async (fn: () => Promise<void>) => {
      const sp = `sp${depth++}`;
      d.exec(`SAVEPOINT ${sp}`);
      try { await fn(); d.exec(`RELEASE ${sp}`); } catch (e) { d.exec(`ROLLBACK TO ${sp}`); d.exec(`RELEASE ${sp}`); throw e; } finally { depth--; }
    },
  };
}
export type NodeDb = ReturnType<typeof nodeDb>;
