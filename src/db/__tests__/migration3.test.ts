// Migration 3 (Phase 10, tasks replace subjects) on a real SQLite database shaped like a v2 phone: every subject,
// session and setting survives, and the numbers the user sees (goal progress, today, streak, stats) don't change.
import { nodeDb, NodeDb } from '../testing/nodeDb';

let mockDb: NodeDb;
jest.mock('../db', () => ({
  getDb: async () => mockDb,
  midnight: jest.requireActual('../db').midnight,
}));

import { goalHours, progressHours } from '../../core/goals';
import { byTask, heatmap, longest, total } from '../../core/stats';
import { computeStreak } from '../../core/streak';
import type { SessionRow } from '../../core/types';
import { activeGoals, winGoal } from '../goals';
import { migrate, migrations } from '../migrations';
import { listStreakEvents } from '../progress';
import { finishCompletedRound, focusedToday, listSessions, createSession } from '../sessions';
import { getSettings } from '../settings';
import { addTask, allTasks, archiveStruckBefore, countRound, deleteTask, getTask, listTasks } from '../tasks';

const NOW = new Date(2026, 11, 6, 15, 0).getTime();
const H = 3_600_000;
const day = (n: number, h = 10) => new Date(2026, 11, 6 + n, h, 0).getTime();
const TZ = -new Date(NOW).getTimezoneOffset();

// a v2 database: migrations 1 and 2 only, with a user's data
async function v2Phone() {
  mockDb = nodeDb();
  mockDb.raw.exec('PRAGMA foreign_keys = ON;');
  mockDb.raw.exec(migrations[0]);
  mockDb.raw.exec(migrations[1]);
  mockDb.raw.exec('PRAGMA user_version = 2');
  const run = (sql: string, ...a: unknown[]) => mockDb.runAsync(sql, ...a);
  await run(`INSERT INTO subjects (id, name, created_at, archived) VALUES (2, 'biochem', ?, 0), (3, 'history', ?, 1), (4, 'maths', ?, 0)`,
    day(-20), day(-19), day(-18));
  const sessions: [number, number, string, number][] = [ // started, focused s, outcome, subject
    [day(-10), 1500, 'completed', 2], [day(-10, 14), 600, 'left', 1], [day(-9), 1500, 'completed', 3],
    [day(-2), 2700, 'completed', 4], [day(-1), 1500, 'completed', 2], [day(-1, 20), 300, 'cancelled', 2],
    [day(0, 9), 1500, 'completed', 1], [day(0, 11), 1500, 'completed', 4], [day(0, 13), 0, 'running', 2],
  ];
  for (const [at, f, o, sub] of sessions) {
    await run(`INSERT INTO sessions (started_at, tz_offset_min, planned_s, focused_s, ended_at, outcome, subject_id)
               VALUES (?, ?, 1500, ?, ?, ?, ?)`, at, TZ, f, o === 'running' ? null : at + f * 1000, o, sub);
  }
  await run('INSERT INTO leaves (session_id, left_at, back_at, counted) VALUES (2, ?, ?, 1)', day(-10, 14) + 600_000, day(-10, 15));
  await run(`INSERT INTO goals (kind, is_win, target_kind, target_hours, created_at) VALUES ('exams', 1, 'hours', 60, ?), ('biz', 0, NULL, NULL, ?)`,
    day(-15), day(-15));
  await run(`INSERT INTO goals (kind, is_win, target_kind, target_hours, created_at, closed_at) VALUES ('work', 1, 'hours', 10, ?, ?)`, day(-30), day(-15));
  for (const [k, v] of [['subjectId', '2'], ['focusMin', '45'], ['onboarded', 'true'], ['deviceId', '"dev-1"']]) {
    await run('INSERT INTO settings (key, value) VALUES (?, ?)', k, v);
  }
  for (const d of ['2026-12-04', '2026-12-05', '2026-12-06']) {
    await run(`INSERT INTO streak_events (id, app, kind, local_day, created_at, updated_at, device_id) VALUES (?, 'cliocus', 'day_hit', ?, 0, 0, 'dev-1')`, `id-${d}`, d);
  }
  await run(`INSERT INTO achievements (id, app, key, local_day, created_at, updated_at, device_id) VALUES ('a1', 'cliocus', 'cliocus_sessions_50', '2026-12-01', 0, 0, 'dev-1')`);
}

const count = async (table: string) => (await mockDb.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`))!.n;

// what the user sees, from the stored rows
async function numbers(sessions: SessionRow[]) {
  const g = (await winGoal())!;
  const streak = computeStreak((await listStreakEvents()).filter((e) => e.kind === 'day_hit').map((e) => e.day), '2026-12-06');
  return {
    winGoalHours: progressHours(g, sessions),
    today: await focusedToday(NOW),
    streak,
    total: total(sessions),
    longest: longest(sessions),
    heat: heatmap(sessions, day(-14), NOW),
    goals: (await activeGoals()).map((x) => [x.kind, x.isWin, x.targetHours]),
  };
}

describe('migration 3 on a v2 phone', () => {
  beforeEach(v2Phone);

  test('every subject, session, leave, goal, setting and progress record is kept; old numbers are unchanged', async () => {
    // before: read with the v2 column name
    const rawBefore = await mockDb.getAllAsync<Record<string, number>>('SELECT * FROM sessions ORDER BY id');
    const before = rawBefore.filter((r) => (r.outcome as unknown) !== 'running').map((r) => ({
      id: r.id, startedAt: r.started_at, tzOffsetMin: r.tz_offset_min, plannedS: r.planned_s, focusedS: r.focused_s,
      endedAt: r.ended_at, outcome: r.outcome as unknown as SessionRow['outcome'], excuseUsed: r.excuse_used === 1, taskId: r.subject_id,
    }));
    const numbersBefore = await numbers(before);
    const counts = { sessions: await count('sessions'), leaves: await count('leaves'), goals: await count('goals'),
      settings: await count('settings'), streak: await count('streak_events'), ach: await count('achievements') };
    const subjectsBefore = await mockDb.getAllAsync<{ id: number; name: string; created_at: number; archived: number }>('SELECT * FROM subjects ORDER BY id');

    await migrate();

    // migrate() runs every later migration too (4: goal deadlines, tested in migration4.test.ts)
    expect((await mockDb.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))!.user_version).toBe(migrations.length);
    expect({ sessions: await count('sessions'), leaves: await count('leaves'), goals: await count('goals'),
      settings: await count('settings'), streak: await count('streak_events'), ach: await count('achievements') }).toEqual(counts);

    // subjects → tasks: same ids, titles, dates, archived; no goal, no round count, nothing struck
    const tasks = await allTasks();
    expect(tasks.map((t) => [t.id, t.title, t.createdAt, t.archived])).toEqual(
      subjectsBefore.map((s) => [s.id, s.name, s.created_at, s.archived === 1]));
    for (const t of tasks) expect([t.goalKind, t.roundsPlanned, t.roundsDone, t.doneAt, t.deletedAt]).toEqual([null, null, 0, null, null]);
    expect((await listTasks()).map((t) => t.id)).toEqual([2, 3, 4]); // id 1 ("just focus") is never listed

    // sessions keep their link (subject_id → task_id) and every other column
    const after = await listSessions(0, NOW + H);
    expect(after).toEqual(before);
    expect(byTask(after)).toEqual(byTask(before));
    expect(await numbers(after)).toEqual(numbersBefore);
    // goal progress by task (13.T) gives the same win-goal hours on migrated data
    const g = (await winGoal())!;
    expect(goalHours(g, after, tasks, (await activeGoals()).map((x) => x.kind))).toBe(numbersBefore.winGoalHours);

    // settings: the current subject is the current task; the rest untouched
    const s = await getSettings();
    expect([s.taskId, s.focusMin, s.onboarded, s.deviceId]).toEqual([2, 45, true, 'dev-1']);
    expect(await mockDb.getFirstAsync("SELECT 1 AS x FROM settings WHERE key = 'subjectId'")).toBeNull();

    // the session link still enforces its foreign key, now to tasks
    expect(await mockDb.getAllAsync('PRAGMA foreign_key_check')).toEqual([]);
    await expect(createSession({ startedAt: NOW, plannedS: 1500, taskId: 99 })).rejects.toThrow();
    await expect(createSession({ startedAt: NOW, plannedS: 1500, taskId: 4 })).resolves.toBeGreaterThan(0);
  });

  test('running migrate again changes nothing', async () => {
    await migrate();
    const snapshot = [await allTasks(), await listSessions(0, NOW + H), await getSettings()];
    await migrate();
    expect([await allTasks(), await listSessions(0, NOW + H), await getSettings()]).toEqual(snapshot);
  });

  test('a fresh install gets the same schema (all three migrations)', async () => {
    mockDb = nodeDb();
    await migrate();
    expect((await allTasks()).map((t) => [t.id, t.title])).toEqual([[1, 'general']]);
    expect((await getSettings()).taskId).toBe(1);
  });
});

describe('tasks repo', () => {
  beforeEach(async () => { mockDb = nodeDb(); await migrate(); });

  test('a completed round counts on its task and strikes it at the round count, in one transaction', async () => {
    const id = await addTask({ title: 'biochem', goalKind: 'biz', roundsPlanned: 2 }, NOW, 'dev-1');
    const s1 = await createSession({ startedAt: NOW, plannedS: 1500, taskId: id });
    expect(await finishCompletedRound(s1, 1500, NOW + 1500_000)).toMatchObject({ roundsDone: 1, doneAt: null });
    const s2 = await createSession({ startedAt: NOW + H, plannedS: 1500, taskId: id });
    expect(await finishCompletedRound(s2, 1500, NOW + 2 * H)).toMatchObject({ roundsDone: 2, doneAt: NOW + 2 * H });
    expect((await listSessions(0, NOW + 3 * H)).map((x) => x.outcome)).toEqual(['completed', 'completed']);
  });

  test('"just focus" rounds and tasks with no round count never strike', async () => {
    const s = await createSession({ startedAt: NOW, plannedS: 1500, taskId: 1 });
    expect(await finishCompletedRound(s, 1500, NOW + 1)).toBeNull();
    expect((await getTask(1))!.roundsDone).toBe(0);
    const open = await addTask({ title: 'reading', goalKind: null, roundsPlanned: null }, NOW, '');
    for (let i = 0; i < 5; i++) await countRound(open, NOW + i);
    expect(await getTask(open)).toMatchObject({ roundsDone: 5, doneAt: null });
  });

  test('struck before today → archived on open; deleted tasks keep their row', async () => {
    const a = await addTask({ title: 'a', goalKind: null, roundsPlanned: 1 }, day(-2), '');
    const b = await addTask({ title: 'b', goalKind: null, roundsPlanned: 1 }, day(-2), '');
    await countRound(a, day(-1));
    await countRound(b, day(0, 9));
    await archiveStruckBefore(day(0, 0), NOW);
    expect((await getTask(a))!.archived).toBe(true);
    expect((await getTask(b))!.archived).toBe(false);
    await deleteTask(b, NOW);
    expect((await listTasks()).map((t) => t.id)).toEqual([a]);
    expect((await getTask(b))!.deletedAt).toBe(NOW);
    await deleteTask(1, NOW);
    expect((await getTask(1))!.deletedAt).toBeNull();
  });
});
