// Migration 4 (goal deadlines) on a real SQLite database shaped like a v3 phone (Phase 10): every goal row, id, date
// and the won / missed flags survive; exam_date → deadline, hours → no deadline, the second goal → tracked only;
// every old progress number is the same. Also: a v3 backup of that phone imports as the same rows, and v4 round-trips.
import { nodeDb, NodeDb } from '../testing/nodeDb';

let mockDb: NodeDb;
jest.mock('../db', () => ({
  getDb: async () => mockDb,
  midnight: jest.requireActual('../db').midnight,
}));

import { BackupRows, buildBackup, parseBackup } from '../../core/backup';
import { goalStatus } from '../../core/goals';
import { goalFor } from '../../core/tasks';
import type { GoalKind } from '../../core/types';
import { readRows, writeRows } from '../backupRows';
import { activeGoals, evaluateGoals, goalsWithHours, saveGoals } from '../goals';
import { migrate, migrations } from '../migrations';

const day = (n: number, h = 10) => new Date(2026, 11, 6 + n, h, 0).getTime();
const NOW = day(0, 15);

type OldGoal = { id: number; kind: GoalKind; is_win: number; target_kind: string | null; target_hours: number | null;
  target_date: string | null; created_at: number; won_at: number | null; closed_at: number | null; last_milestone: number; missed_seen: number };

// a v3 database (migrations 1–3) with: an active exam_date win goal, an active second goal (no target), a closed
// hours goal that was won, and a closed exam goal that was missed (and seen)
async function v3Phone() {
  mockDb = nodeDb();
  mockDb.raw.exec('PRAGMA foreign_keys = ON;');
  for (const m of migrations.slice(0, 3)) mockDb.raw.exec(m);
  mockDb.raw.exec('PRAGMA user_version = 3');
  const run = (sql: string, ...a: unknown[]) => mockDb.runAsync(sql, ...a);
  await run(`INSERT INTO tasks (id, title, goal_kind, created_at, updated_at) VALUES (2, 'biochem', 'exams', ?, ?), (3, 'pitch deck', 'biz', ?, ?)`,
    day(-20), day(-20), day(-20), day(-20));
  const sessions: [number, number, string, number][] = [ // started, focused s, outcome, task
    [day(-40), 3600, 'completed', 1], [day(-12), 1500, 'completed', 2], [day(-11), 600, 'left', 1],
    [day(-10), 1500, 'completed', 3], [day(-3), 2700, 'completed', 1], [day(-2), 1500, 'cancelled', 3],
    [day(0, 9), 1500, 'completed', 2], [day(20), 1500, 'completed', 2], // a round after the exam date
  ];
  for (const [at, f, o, task] of sessions) {
    await run(`INSERT INTO sessions (started_at, tz_offset_min, planned_s, focused_s, ended_at, outcome, task_id)
               VALUES (?, 330, 1500, ?, ?, ?, ?)`, at, f, at + f * 1000, o, task);
  }
  await run(`INSERT INTO goals (id, kind, is_win, target_kind, target_hours, target_date, created_at, last_milestone)
             VALUES (5, 'exams', 1, 'exam_date', 60, '2026-12-20', ?, 25)`, day(-15));
  await run(`INSERT INTO goals (id, kind, is_win, target_kind, target_hours, created_at) VALUES (6, 'biz', 0, NULL, NULL, ?)`, day(-15));
  await run(`INSERT INTO goals (id, kind, is_win, target_kind, target_hours, created_at, won_at, closed_at, last_milestone)
             VALUES (2, 'work', 1, 'hours', 1, ?, ?, ?, 75)`, day(-45), day(-40), day(-15));
  await run(`INSERT INTO goals (id, kind, is_win, target_kind, target_hours, target_date, created_at, closed_at, missed_seen)
             VALUES (3, 'studies', 1, 'exam_date', 100, '2026-11-20', ?, ?, 1)`, day(-44), day(-15));
}

// progress as the v3 app computed it (13 / 13.T before deadlines): exam goals up to the end of target_date
async function oldNumbers() {
  const goals = await mockDb.getAllAsync<OldGoal>('SELECT * FROM goals ORDER BY id');
  const sessions = await mockDb.getAllAsync<{ started_at: number; focused_s: number; outcome: string; task_id: number }>(
    "SELECT * FROM sessions WHERE outcome != 'running'");
  const tasks = await mockDb.getAllAsync<{ id: number; goal_kind: GoalKind | null }>('SELECT id, goal_kind FROM tasks');
  const active = goals.filter((g) => g.closed_at === null).sort((a, b) => b.is_win - a.is_win || a.id - b.id).map((g) => g.kind);
  const end = (d: string) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd + 1).getTime(); };
  return Object.fromEntries(goals.filter((g) => g.closed_at === null).map((g) => {
    const until = g.target_kind === 'exam_date' && g.target_date ? end(g.target_date) : Infinity;
    const s = sessions.filter((x) => {
      const t = tasks.find((k) => k.id === x.task_id) ?? null;
      return goalFor(t && { id: t.id, goalKind: t.goal_kind }, active) === g.kind && x.started_at >= g.created_at && x.started_at < until;
    }).reduce((a, x) => a + x.focused_s, 0);
    return [g.id, s / 3600];
  }));
}

describe('migration 4 on a v3 phone', () => {
  beforeEach(v3Phone);

  test('every goal row, id, date and flag is kept; exam_date → deadline; old progress numbers are the same', async () => {
    const before = await mockDb.getAllAsync<OldGoal>('SELECT * FROM goals ORDER BY id');
    const numbersBefore = await oldNumbers();
    const counts = async () => Promise.all(['sessions', 'tasks', 'goals', 'settings'].map(async (t) =>
      (await mockDb.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`))!.n));
    const countsBefore = await counts();

    await migrate();

    expect((await mockDb.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))!.user_version).toBe(4);
    expect(await counts()).toEqual(countsBefore);
    const after = await mockDb.getAllAsync<Record<string, unknown>>('SELECT * FROM goals ORDER BY id');
    expect(after).toEqual(before.map((g) => ({
      id: g.id, kind: g.kind, is_win: g.is_win, target_hours: g.target_hours,
      deadline: g.target_kind === 'exam_date' ? g.target_date : null,
      created_at: g.created_at, won_at: g.won_at, failed_at: null, closed_at: g.closed_at,
      last_milestone: g.last_milestone, missed_seen: g.missed_seen,
    })));
    // the exam goal keeps its date as the deadline, the second goal is tracked only, old flags carried
    expect(after.map((g) => [g.id, g.deadline, g.target_hours, g.won_at !== null, g.missed_seen])).toEqual([
      [2, null, 1, true, 0], [3, '2026-11-20', 100, false, 1], [5, '2026-12-20', 60, false, 0], [6, null, null, false, 0],
    ]);

    // the same hours as before for each active goal (by task, exam window to the end of the date)
    const now = await goalsWithHours(NOW);
    expect(Object.fromEntries(now.map((x) => [x.goal.id, x.hours]))).toEqual(numbersBefore);
    expect(now.map((x) => [x.goal.kind, goalStatus(x.goal, x.hours, NOW)])).toEqual([['exams', 'active'], ['biz', 'tracked']]);
    expect(await mockDb.getAllAsync('PRAGMA foreign_key_check')).toEqual([]);
  });

  test('running migrate again changes nothing; a fresh install has the same schema', async () => {
    await migrate();
    const snap = await readRows(mockDb);
    await migrate();
    expect(await readRows(mockDb)).toEqual(snap);
    mockDb = nodeDb();
    await migrate();
    expect(await activeGoals()).toEqual([]);
    await saveGoals([{ kind: 'exams', targetHours: 50, deadline: '2026-12-31' }, { kind: 'biz', targetHours: 20, deadline: null }], NOW);
    expect((await activeGoals()).map((g) => [g.kind, g.isWin, g.targetHours, g.deadline])).toEqual([
      ['exams', true, 50, '2026-12-31'], ['biz', false, 20, null],
    ]);
  });

  test('the second goal gets a target in the editor in place: same row, its hours carry on', async () => {
    await migrate();
    const hoursBefore = (await goalsWithHours(NOW)).find((x) => x.goal.id === 6)!.hours;
    expect(hoursBefore).toBeGreaterThan(0);
    await saveGoals([{ kind: 'exams', targetHours: 60, deadline: '2026-12-20' }, { kind: 'biz', targetHours: 10, deadline: '2027-01-10' }], NOW);
    const g = (await goalsWithHours(NOW)).find((x) => x.goal.kind === 'biz')!;
    expect([g.goal.id, g.goal.targetHours, g.goal.deadline, g.hours]).toEqual([6, 10, '2027-01-10', hoursBefore]);
    // the exam goal kept its row and milestone (target unchanged)
    expect((await activeGoals()).find((x) => x.kind === 'exams')).toMatchObject({ id: 5, lastMilestone: 25 });
  });

  test('a deadline passing: the check records the failure once; it stays failed; "try again" restarts from now', async () => {
    await migrate();
    const after = day(15, 1);   // 21 dec, the exam deadline (20 dec) is over
    const r = await evaluateGoals(after);
    expect(r.map((x) => [x.goal.id, x.status])).toEqual([[5, 'failed'], [6, 'tracked']]);
    expect((await activeGoals())[0].failedAt).toBe(after);
    await evaluateGoals(after + 1000);
    expect((await activeGoals())[0].failedAt).toBe(after);   // not touched again
    // try again: same kind and hours, a new deadline → a new row from now; the old one is closed
    await saveGoals([{ kind: 'exams', targetHours: 60, deadline: '2027-01-31' }, { kind: 'biz', targetHours: 10, deadline: null }], after);
    const goals = await activeGoals();
    expect(goals[0]).toMatchObject({ kind: 'exams', createdAt: after, deadline: '2027-01-31', failedAt: null, wonAt: null });
    expect(goals[0].id).not.toBe(5);
    expect(await mockDb.getFirstAsync('SELECT closed_at FROM goals WHERE id = 5')).toEqual({ closed_at: after });
  });

  test('a v3 backup of this phone imports as the same rows migration 4 makes; v4 round-trips', async () => {
    const file: Record<string, unknown> = { app: 'cliocus', version: 3, exportedAt: NOW };
    for (const t of ['tasks', 'sessions', 'leaves', 'goals', 'settings', 'streak_events', 'achievements']) {
      file[t] = await mockDb.getAllAsync(`SELECT * FROM ${t}`);
    }
    await migrate();
    const migrated = await readRows(mockDb);

    const importInto = async (data: BackupRows) => {
      mockDb = nodeDb();
      await migrate();
      await mockDb.withTransactionAsync(() => writeRows(mockDb, data));
    };
    await importInto(parseBackup(JSON.stringify(file))!);
    expect(await readRows(mockDb)).toEqual(migrated);

    // v4: a failed goal and a won one with deadlines come back as they were
    await evaluateGoals(day(15, 1));
    await mockDb.runAsync('UPDATE goals SET won_at = ? WHERE id = 6', NOW);
    const before = await readRows(mockDb);
    await importInto(parseBackup(JSON.stringify(buildBackup('cliocus', NOW, before)))!);
    expect(await readRows(mockDb)).toEqual(before);
  });
});
