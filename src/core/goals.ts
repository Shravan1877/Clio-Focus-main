import { localDay } from './format';
import type { GoalRow, SessionRow } from './types';

const DAY_MS = 86_400_000;

export function checkGoal(o: { goal: GoalRow; doneHBefore: number; doneHAfter: number; now: number }):
  { milestone: 0 | 25 | 50 | 75 | null; justWon: boolean } {
  const { goal, doneHAfter, now } = o;
  if (!goal.targetHours) return { milestone: null, justWon: false };
  const pct = doneHAfter / goal.targetHours * 100;
  const inTime = goal.targetKind !== 'exam_date' || (goal.targetDate !== null && localDay(now) <= goal.targetDate);
  if (goal.wonAt === null && doneHAfter >= goal.targetHours && inTime) return { milestone: null, justWon: true };
  const milestone = ([75, 50, 25] as const).find((m) => m <= pct && m > goal.lastMilestone) ?? null;
  return { milestone, justWon: false };
}

// end of the target date, local time (exclusive)
function endOfDay(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d + 1).getTime();
}

// focused hours since the goal was created (exam: up to the end of target_date)
export function progressHours(goal: GoalRow, sessions: Pick<SessionRow, 'startedAt' | 'focusedS' | 'outcome'>[]) {
  const until = goal.targetKind === 'exam_date' && goal.targetDate ? endOfDay(goal.targetDate) : Infinity;
  const s = sessions
    .filter((x) => x.outcome !== 'running' && x.startedAt >= goal.createdAt && x.startedAt < until)
    .reduce((acc, x) => acc + x.focusedS, 0);
  return s / 3600;
}

// whole days from today (local) to targetDate
export function daysLeft(targetDate: string, now: number) {
  const [ty, tm, td] = targetDate.split('-').map(Number);
  const [y, m, d] = localDay(now).split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / DAY_MS);
}

export function isMissed(goal: GoalRow, now: number) {
  return goal.targetKind === 'exam_date' && goal.targetDate !== null && localDay(now) > goal.targetDate &&
    goal.wonAt === null && !goal.missedSeen;
}
