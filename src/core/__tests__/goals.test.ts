import {
  checkGoal, daysLeft, deadlineEnd, draftOk, evaluateGoal, goalHours, goalOfTask, goalStatus, isFinished, isMissed,
  minDeadline, planGoalSave, progressHours,
} from '../goals';
import type { GoalRow } from '../types';

const NOW = new Date(2026, 10, 1, 12).getTime();
const at = (d: number, h: number, m = 0) => new Date(2026, 10, d, h, m).getTime();   // November 2026, local

const goal = (over: Partial<GoalRow> = {}): GoalRow => ({
  id: 1, kind: 'exams', isWin: true, targetHours: 100, deadline: null,
  createdAt: 0, wonAt: null, failedAt: null, closedAt: null, lastMilestone: 0, missedSeen: false, ...over,
});

describe('goals', () => {
  test('milestones', () => {
    expect(checkGoal({ goal: goal(), doneHBefore: 20, doneHAfter: 30, now: NOW }))
      .toEqual({ milestone: 25, justWon: false });
    expect(checkGoal({ goal: goal({ lastMilestone: 25 }), doneHBefore: 30, doneHAfter: 55, now: NOW }))
      .toEqual({ milestone: 50, justWon: false });
    expect(checkGoal({ goal: goal({ lastMilestone: 50 }), doneHBefore: 55, doneHAfter: 60, now: NOW }))
      .toEqual({ milestone: null, justWon: false });
  });

  test('reaching the target → justWon, no milestone; never twice; never on a failed goal', () => {
    expect(checkGoal({ goal: goal({ lastMilestone: 75 }), doneHBefore: 99, doneHAfter: 100, now: NOW }))
      .toEqual({ milestone: null, justWon: true });
    expect(checkGoal({ goal: goal({ wonAt: 5 }), doneHBefore: 100, doneHAfter: 101, now: NOW }).justWon).toBe(false);
    expect(checkGoal({ goal: goal({ failedAt: 5 }), doneHBefore: 99, doneHAfter: 100, now: NOW }))
      .toEqual({ milestone: null, justWon: false });
    expect(checkGoal({ goal: goal({ targetHours: null }), doneHBefore: 0, doneHAfter: 100, now: NOW }).justWon).toBe(false);
  });

  test('daysLeft 2026-11-01 → 2026-12-12 = 41', () => {
    expect(daysLeft('2026-12-12', NOW)).toBe(41);
  });
});

describe('deadlines: status (Sravan, 6 Dec 2026)', () => {
  const g = goal({ targetHours: 10, deadline: '2026-11-10', createdAt: at(1, 9) });
  const s = (startedAt: number, focusedS = 3600) => ({ startedAt, focusedS, outcome: 'completed' as const, taskId: 1 });
  const ten = (lastAt: number) => [...Array.from({ length: 9 }, (_, i) => s(at(2 + i % 8, 10))), s(lastAt)];

  test('the deadline is the end of that local day', () => {
    expect(deadlineEnd(g)).toBe(new Date(2026, 10, 11).getTime());
    expect(deadlineEnd(goal())).toBe(Infinity);
  });

  test('target reached on the deadline day, a minute before local midnight → won, also checked after midnight', () => {
    const h = progressHours(g, ten(at(10, 23, 59)));
    expect(h).toBe(10);
    expect(goalStatus(g, h, at(10, 23, 59) + 3_600_000)).toBe('won');   // checked when it ends, after midnight
    expect(evaluateGoal(g, h, at(11, 9))).toEqual({ status: 'won', justWon: true, justFailed: false });
  });

  test('a round started a minute after midnight does not count: failed', () => {
    const h = progressHours(g, ten(at(11, 0, 1)));
    expect(h).toBe(9);
    expect(evaluateGoal(g, h, at(11, 1, 1))).toEqual({ status: 'failed', justWon: false, justFailed: true });
  });

  test('short of the target: active a minute before midnight, failed at midnight', () => {
    expect(goalStatus(g, 9, at(10, 23, 59))).toBe('active');
    expect(goalStatus(g, 9, new Date(2026, 10, 11).getTime())).toBe('failed');
    expect(goalStatus(g, 9, at(11, 0, 1))).toBe('failed');
  });

  test('a round still running that started before midnight holds the verdict until it ends', () => {
    expect(goalStatus(g, 9, at(11, 0, 10), at(10, 23, 50))).toBe('active');
    expect(goalStatus(g, 9, at(11, 0, 10), at(11, 0, 5))).toBe('failed');   // started after: no help
  });

  test('reached after the deadline: hours stop at the deadline, and a failed goal stays failed', () => {
    const late = [...ten(at(12, 10)), s(at(13, 10)), s(at(14, 10))];
    expect(progressHours(g, late)).toBe(9);
    const failed = { ...g, failedAt: at(11, 0, 1) };
    expect(goalStatus(failed, 9, at(20, 0))).toBe('failed');
    expect(goalStatus(failed, 50, at(20, 0))).toBe('failed');   // even if the hours were there
    expect(evaluateGoal(failed, 50, at(20, 0))).toEqual({ status: 'failed', justWon: false, justFailed: false });
    expect(checkGoal({ goal: failed, doneHBefore: 9, doneHAfter: 12, now: at(20, 0) }).justWon).toBe(false);
  });

  test('no deadline: never fails; won whenever the target is reached; won never flips back', () => {
    const open = goal({ targetHours: 10, deadline: null });
    expect(goalStatus(open, 9.9, at(1, 0) + 10 * 365 * 86_400_000)).toBe('active');
    expect(goalStatus(open, 10, NOW)).toBe('won');
    expect(goalStatus({ ...open, wonAt: 1 }, 0, NOW)).toBe('won');
    expect(goalStatus({ ...g, wonAt: 1 }, 0, at(25, 0))).toBe('won');
  });

  test('tracked only (no target): never won or failed', () => {
    const tracked = goal({ targetHours: null, deadline: null });
    expect(goalStatus(tracked, 1000, NOW)).toBe('tracked');
    expect(evaluateGoal(tracked, 1000, NOW)).toEqual({ status: 'tracked', justWon: false, justFailed: false });
    expect(isFinished(tracked, 1000, NOW)).toBe(false);
  });

  test('deadline changed on an active goal: a later deadline keeps it alive and counts the rounds up to it', () => {
    const sessions = ten(at(12, 10));
    expect(goalStatus(g, progressHours(g, sessions), at(12, 12))).toBe('failed');
    const moved = { ...g, deadline: '2026-11-15' };
    expect(progressHours(moved, sessions)).toBe(10);
    expect(goalStatus(moved, progressHours(moved, sessions), at(12, 12))).toBe('won');
    const earlier = { ...g, deadline: '2026-11-05' };
    expect(goalStatus(earlier, progressHours(earlier, sessions), at(6, 1))).toBe('failed');
  });

  test('both goals are independent: one fails, the other wins, by task', () => {
    const win = goal({ id: 1, kind: 'exams', targetHours: 2, deadline: '2026-11-05', createdAt: at(1, 0) });
    const second = goal({ id: 2, kind: 'biz', isWin: false, targetHours: 2, deadline: '2026-11-20', createdAt: at(1, 0) });
    const tasks = [{ id: 1, goalKind: null }, { id: 3, goalKind: 'biz' as const }];
    const rounds = [{ ...s(at(2, 10)), taskId: 1 }, { ...s(at(3, 10)), taskId: 3 }, { ...s(at(4, 10)), taskId: 3 }];
    const kinds = ['exams', 'biz'] as ('exams' | 'biz')[];
    const hw = goalHours(win, rounds, tasks, kinds);
    const hs = goalHours(second, rounds, tasks, kinds);
    expect([hw, hs]).toEqual([1, 2]);
    expect([goalStatus(win, hw, at(6, 0)), goalStatus(second, hs, at(6, 0))]).toEqual(['failed', 'won']);
    expect(goalOfTask({ id: 3, goalKind: 'biz' }, [win, second])?.id).toBe(2);
    expect(goalOfTask(null, [win, second])?.id).toBe(1);
  });

  test('missed: failed and not yet seen on G1', () => {
    expect(isMissed(g, 9, at(12, 0))).toBe(true);
    expect(isMissed({ ...g, missedSeen: true }, 9, at(12, 0))).toBe(false);
    expect(isMissed(g, 9, at(9, 0))).toBe(false);
  });
});

describe('the goal editor', () => {
  test('a deadline must be at least tomorrow when set; an unchanged one is kept; hours 5–500 step 5', () => {
    expect(minDeadline(at(10, 23, 59))).toBe('2026-11-11');
    const d = (deadline: string | null, targetHours = 50) => ({ kind: 'exams' as const, targetHours, deadline });
    expect(draftOk(d('2026-11-11'), at(10, 12), null)).toBe(true);
    expect(draftOk(d('2026-11-10'), at(10, 12), null)).toBe(false);
    expect(draftOk(d(null), at(10, 12), null)).toBe(true);
    expect(draftOk(d('2026-11-10'), at(10, 12), goal({ deadline: '2026-11-10' }))).toBe(true);
    expect(draftOk(d(null, 3), NOW, null)).toBe(false);
    expect(draftOk(d(null, 505), NOW, null)).toBe(false);
    expect(draftOk(d(null, 52), NOW, null)).toBe(false);
  });

  test('active goals are edited in place, won or failed ones restart from now, unpicked ones close', () => {
    const active = goal({ id: 1, kind: 'exams', targetHours: 50, deadline: '2026-12-01' });
    const failed = goal({ id: 2, kind: 'biz', isWin: false, targetHours: 20, deadline: '2026-10-01', failedAt: 5 });
    const won = goal({ id: 3, kind: 'work', isWin: false, targetHours: 5, wonAt: 9 });
    const plan = planGoalSave([
      { kind: 'exams', targetHours: 60, deadline: '2026-12-10' },
      { kind: 'biz', targetHours: 20, deadline: '2026-12-31' },
    ], [{ goal: active, hours: 10 }, { goal: failed, hours: 3 }, { goal: won, hours: 5 }], NOW);
    expect(plan).toEqual([
      { op: 'close', id: 3 },
      { op: 'close', id: 2 },
      { op: 'update', id: 1, isWin: true, resetMilestone: true, draft: { kind: 'exams', targetHours: 60, deadline: '2026-12-10' } },
      { op: 'insert', isWin: false, draft: { kind: 'biz', targetHours: 20, deadline: '2026-12-31' } },
    ]);
    // only the deadline changed: no milestone reset
    expect(planGoalSave([{ kind: 'exams', targetHours: 50, deadline: null }], [{ goal: active, hours: 10 }], NOW))
      .toEqual([{ op: 'update', id: 1, isWin: true, resetMilestone: false, draft: { kind: 'exams', targetHours: 50, deadline: null } }]);
  });
});

describe('goal hours by task (v1.1, 13.T)', () => {
  const H = 3_600_000;
  const s = (taskId: number, startedAt: number, focusedS = 3600, outcome: 'completed' | 'left' | 'cancelled' | 'running' = 'completed') =>
    ({ taskId, startedAt, focusedS, outcome });
  const win = goal({ kind: 'exams', createdAt: 10 * H });
  const second = goal({ id: 2, kind: 'biz', isWin: false, targetHours: null, createdAt: 10 * H });
  const kinds = ['exams', 'biz'] as const;
  const tasks = [
    { id: 1, goalKind: null }, { id: 2, goalKind: null }, { id: 3, goalKind: 'biz' as const },
    { id: 4, goalKind: 'work' as const }, { id: 5, goalKind: 'exams' as const },
  ];

  test('old data (just focus and migrated tasks): the same number as before', () => {
    const old = [s(1, 11 * H), s(2, 12 * H, 1800), s(2, 13 * H, 600, 'left')];
    expect(goalHours(win, old, tasks, [...kinds])).toBe(progressHours(win, old));
    expect(goalHours(second, old, tasks, [...kinds])).toBe(0);
  });
  test('"just focus" counts toward the win goal only', () => {
    expect(goalHours(win, [s(1, 11 * H)], tasks, [...kinds])).toBe(1);
    expect(goalHours(second, [s(1, 11 * H)], tasks, [...kinds])).toBe(0);
  });
  test("a task on the second goal counts toward it, not the win goal", () => {
    expect(goalHours(second, [s(3, 11 * H)], tasks, [...kinds])).toBe(1);
    expect(goalHours(win, [s(3, 11 * H)], tasks, [...kinds])).toBe(0);
  });
  test('a task whose goal is not active counts toward the win goal', () => {
    expect(goalHours(win, [s(4, 11 * H)], tasks, [...kinds])).toBe(1);
  });
  test('failed and given-up rounds count their minutes; running rounds do not', () => {
    expect(goalHours(win, [s(5, 11 * H, 900, 'left'), s(5, 12 * H, 900, 'cancelled'), s(5, 13 * H, 900, 'running')], tasks, [...kinds])).toBe(0.5);
  });
  test('a goal with a deadline: before created_at and after the end of the deadline day do not count', () => {
    const dated = goal({ deadline: '2026-11-02', createdAt: new Date(2026, 10, 1, 9).getTime() });
    const d = (dd: number, h: number) => new Date(2026, 10, dd, h).getTime();
    expect(goalHours(dated, [s(5, d(1, 8)), s(5, d(1, 10)), s(5, d(2, 23)), s(5, d(3, 1))], tasks, [...kinds])).toBe(2);
  });
  test("a deleted task's rounds still count (its row stays)", () => {
    expect(goalHours(second, [s(3, 11 * H)], [{ id: 3, goalKind: 'biz' }], [...kinds])).toBe(1);
  });
});
