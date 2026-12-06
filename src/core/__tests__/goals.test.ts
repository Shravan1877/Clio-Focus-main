import { checkGoal, daysLeft, isMissed } from '../goals';
import type { GoalRow } from '../types';

const NOW = new Date(2026, 10, 1, 12).getTime();

const goal = (over: Partial<GoalRow> = {}): GoalRow => ({
  id: 1, kind: 'exams', isWin: true, targetKind: 'hours', targetHours: 100, targetDate: null,
  createdAt: 0, wonAt: null, closedAt: null, lastMilestone: 0, missedSeen: false, ...over,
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

  test('reaching the target → justWon, no milestone', () => {
    expect(checkGoal({ goal: goal({ lastMilestone: 75 }), doneHBefore: 99, doneHAfter: 100, now: NOW }))
      .toEqual({ milestone: null, justWon: true });
  });

  test('exam date in the past, not won → isMissed', () => {
    expect(isMissed(goal({ targetKind: 'exam_date', targetDate: '2026-10-31' }), NOW)).toBe(true);
  });

  test('daysLeft 2026-11-01 → 2026-12-12 = 41', () => {
    expect(daysLeft('2026-12-12', NOW)).toBe(41);
  });
});

describe('goal hours by task (v1.1, 13.T)', () => {
  const { goalHours, progressHours } = jest.requireActual('../goals') as typeof import('../goals');
  const H = 3_600_000;
  const s = (taskId: number, startedAt: number, focusedS = 3600, outcome: 'completed' | 'left' | 'cancelled' | 'running' = 'completed') =>
    ({ taskId, startedAt, focusedS, outcome });
  const win = goal({ kind: 'exams', createdAt: 10 * H });
  const second = goal({ id: 2, kind: 'biz', isWin: false, targetKind: null, targetHours: null, createdAt: 10 * H });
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
  test('exam goal: before created_at and after the end of the date do not count', () => {
    const exam = goal({ targetKind: 'exam_date', targetDate: '2026-11-02', createdAt: new Date(2026, 10, 1, 9).getTime() });
    const at = (d: number, h: number) => new Date(2026, 10, d, h).getTime();
    expect(goalHours(exam, [s(5, at(1, 8)), s(5, at(1, 10)), s(5, at(2, 23)), s(5, at(3, 1))], tasks, [...kinds])).toBe(2);
  });
  test("a deleted task's rounds still count (its row stays)", () => {
    expect(goalHours(second, [s(3, 11 * H)], [{ id: 3, goalKind: 'biz' }], [...kinds])).toBe(1);
  });
});
