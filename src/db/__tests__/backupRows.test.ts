// Backup v3 (14.T) on real SQLite: export then import with the new code gives back every row, and a version 2 or 1
// file from an old phone imports into a v3 database as exactly the rows migration 3 would have made of that phone.
import { nodeDb, NodeDb } from '../testing/nodeDb';

let mockDb: NodeDb;
jest.mock('../db', () => ({
  getDb: async () => mockDb,
  midnight: jest.requireActual('../db').midnight,
}));

import { BackupRows, buildBackup, parseBackup } from '../../core/backup';
import { goalHours } from '../../core/goals';
import { byTask } from '../../core/stats';
import { readRows, writeRows } from '../backupRows';
import { activeGoals, winGoal } from '../goals';
import { migrate, migrations } from '../migrations';
import { listSessions } from '../sessions';
import { addTask, allTasks, countRound, deleteTask } from '../tasks';

const day = (n: number, h = 10) => new Date(2026, 11, 6 + n, h, 0).getTime();
const NOW = day(0, 15);

// an old phone at migration 2 with a user's data; returns its version 2 export, as the v1.0 app wrote it
async function v2Phone(): Promise<string> {
  mockDb = nodeDb();
  mockDb.raw.exec('PRAGMA foreign_keys = ON;');
  mockDb.raw.exec(migrations[0]);
  mockDb.raw.exec(migrations[1]);
  mockDb.raw.exec('PRAGMA user_version = 2');
  const run = (sql: string, ...a: unknown[]) => mockDb.runAsync(sql, ...a);
  await run(`INSERT INTO subjects (id, name, created_at, archived) VALUES (2, 'biochem', ?, 0), (3, 'history', ?, 1)`, day(-20), day(-19));
  const list: [number, number, string, number][] = [
    [day(-10), 1500, 'completed', 2], [day(-10, 14), 600, 'left', 1], [day(-9), 1500, 'completed', 3], [day(0, 9), 1500, 'completed', 1],
  ];
  for (const [at, f, o, sub] of list) {
    await run(`INSERT INTO sessions (started_at, tz_offset_min, planned_s, focused_s, ended_at, outcome, subject_id)
               VALUES (?, 330, 1500, ?, ?, ?, ?)`, at, f, at + f * 1000, o, sub);
  }
  await run('INSERT INTO leaves (session_id, left_at, back_at, counted) VALUES (2, ?, ?, 1)', day(-10, 14) + 600_000, day(-10, 15));
  await run(`INSERT INTO goals (kind, is_win, target_kind, target_hours, created_at) VALUES ('exams', 1, 'hours', 60, ?)`, day(-15));
  for (const [k, v] of [['subjectId', '2'], ['focusMin', '45'], ['deviceId', '"dev-1"']]) {
    await run('INSERT INTO settings (key, value) VALUES (?, ?)', k, v);
  }
  await run(`INSERT INTO streak_events (id, app, kind, local_day, created_at, updated_at, device_id) VALUES ('s1', 'cliocus', 'day_hit', '2026-12-05', 0, 0, 'dev-1')`);
  await run(`INSERT INTO achievements (id, app, key, local_day, created_at, updated_at, device_id) VALUES ('a1', 'cliocus', 'cliocus_sessions_50', '2026-12-01', 0, 0, 'dev-1')`);
  const file: Record<string, unknown> = { app: 'cliocus', version: 2, exportedAt: NOW };
  for (const t of ['subjects', 'sessions', 'leaves', 'goals', 'settings', 'streak_events', 'achievements']) {
    file[t] = await mockDb.getAllAsync(`SELECT * FROM ${t}`);
  }
  return JSON.stringify(file);
}

// a fresh install at migration 3, with the file's rows imported in one transaction (as importAll does)
async function importInto(data: BackupRows) {
  mockDb = nodeDb();
  await migrate();
  await mockDb.withTransactionAsync(() => writeRows(mockDb, data));
}

async function numbers() {
  const sessions = await listSessions(0, NOW);
  const g = (await winGoal())!;
  return { byTask: byTask(sessions), win: goalHours(g, sessions, await allTasks(), (await activeGoals()).map((x) => x.kind)) };
}

describe('backup v3 on real SQLite', () => {
  test('export then import gives back every row, tasks with goals, dots, strikes and deletes included', async () => {
    await v2Phone();
    await migrate();
    const t = await addTask({ title: 'read ch.4', goalKind: 'exams', roundsPlanned: 2 }, day(0, 8), 'dev-1');
    await countRound(t, day(0, 9));
    await countRound(t, day(0, 10));   // struck
    const gone = await addTask({ title: 'old', goalKind: null, roundsPlanned: 1 }, day(0, 8), 'dev-1');
    await deleteTask(gone, day(0, 11));
    const before = await readRows(mockDb);
    const numbersBefore = await numbers();

    const text = JSON.stringify(buildBackup('cliocus', NOW, before));
    const data = parseBackup(text)!;
    expect(data).not.toBeNull();
    await importInto(data);

    expect(await readRows(mockDb)).toEqual(before);
    expect(await numbers()).toEqual(numbersBefore);
    expect(await mockDb.getAllAsync('PRAGMA foreign_key_check')).toEqual([]);
  });

  test('a version 2 file imports as the same rows migration 3 makes of that phone', async () => {
    const text = await v2Phone();
    await migrate();
    const migrated = await readRows(mockDb);
    const numbersMigrated = await numbers();

    await importInto(parseBackup(text)!);
    expect(await readRows(mockDb)).toEqual(migrated);
    expect(await numbers()).toEqual(numbersMigrated);
    expect((await allTasks()).map((x) => x.title)).toEqual(['general', 'biochem', 'history']);
    expect(await mockDb.getFirstAsync("SELECT value FROM settings WHERE key = 'taskId'")).toEqual({ value: '2' });
  });

  test('a version 1 file imports the same way, with no streaks or achievements', async () => {
    const v2 = JSON.parse(await v2Phone());
    await migrate();
    const migrated = await readRows(mockDb);
    const numbersMigrated = await numbers();

    const { streak_events: _s, achievements: _a, ...v1 } = v2;
    await importInto(parseBackup(JSON.stringify({ ...v1, version: 1 }))!);
    expect(await readRows(mockDb)).toEqual({ ...migrated, streak_events: [], achievements: [] });
    expect(await numbers()).toEqual(numbersMigrated);
  });

  test('a file without "just focus" still gets it back; a bad row rolls the whole import back', async () => {
    const text = await v2Phone();
    await migrate();
    const kept = await readRows(mockDb);
    const data = parseBackup(text)!;

    await importInto({ ...data, tasks: data.tasks.filter((x) => x.id !== 1), sessions: [], leaves: [] });
    expect((await allTasks()).map((x) => x.id)).toEqual([1, 2, 3]);

    // a session pointing at a task that isn't there: foreign key fails, nothing changes
    mockDb = nodeDb();
    await migrate();
    await mockDb.withTransactionAsync(() => writeRows(mockDb, kept));
    const bad = { ...kept, sessions: [{ ...kept.sessions[0], task_id: 99 }] };
    await expect(mockDb.withTransactionAsync(() => writeRows(mockDb, bad))).rejects.toThrow();
    expect(await readRows(mockDb)).toEqual(kept);
  });
});
