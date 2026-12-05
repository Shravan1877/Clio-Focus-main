// A tiny database interface, so the storage rules can run on the phone (expo-sqlite)
// and in tests (Node's built-in SQLite) with the same code.

export type SqlValue = string | number | null;

/** Plain SQL access. */
export interface Sql {
  exec(sql: string): Promise<void>;
  run(sql: string, params?: SqlValue[]): Promise<void>;
  get<T>(sql: string, params?: SqlValue[]): Promise<T | null>;
  all<T>(sql: string, params?: SqlValue[]): Promise<T[]>;
}

export interface RawDb extends Sql {
  close(): Promise<void>;
}

/**
 * The database the kit uses. Every call runs one at a time, in order, so two things
 * happening at once (e.g. two achievements) can never interleave inside a transaction.
 */
export interface Db extends Sql {
  /** Runs `fn` in one transaction. Use only `tx` inside it. Rolls back if `fn` throws. */
  transaction<T>(fn: (tx: Sql) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export function createDb(raw: RawDb): Db {
  let queue: Promise<unknown> = Promise.resolve();
  const serial = <T>(task: () => Promise<T>): Promise<T> => {
    const result = queue.then(task, task);
    queue = result.catch(() => undefined);
    return result;
  };

  return {
    exec: (sql) => serial(() => raw.exec(sql)),
    run: (sql, params) => serial(() => raw.run(sql, params)),
    get: (sql, params) => serial(() => raw.get(sql, params)),
    all: (sql, params) => serial(() => raw.all(sql, params)),
    close: () => serial(() => raw.close()),
    transaction: (fn) =>
      serial(async () => {
        await raw.exec('BEGIN');
        try {
          const value = await fn(raw);
          await raw.exec('COMMIT');
          return value;
        } catch (e) {
          await raw.exec('ROLLBACK');
          throw e;
        }
      }),
  };
}
