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
