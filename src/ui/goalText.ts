// A goal's target and deadline in plain words (deadlines, Sravan 6 Dec 2026), from copy.ts:
// G1 "50 hours by 3 mar · 12 days left" / "50 hours · no deadline", T4 "by 3 mar · 12 days left" / "no deadline",
// the tasks page "12 of 50 h by 3 mar · 12 days left" / "12 of 50 h · no deadline".
import { copy, fill } from '../copy';
import { dmmm } from '../core/format';
import { daysLeft, GoalStatus } from '../core/goals';
import type { GoalRow } from '../core/types';

/** " · 12 days left", " · 1 day left", " · last day", " · date passed"; nothing once won. */
export function daysNote(deadline: string, status: GoalStatus | null, now: number) {
  if (status === 'won') return '';
  const d = daysLeft(deadline, now);
  if (status === 'failed' || d < 0) return copy.goals.datePassed;
  return d === 0 ? copy.goals.lastDay : d === 1 ? copy.goals.dayLeft : fill(copy.goals.daysLeft, { d });
}

/** G1's target line. Tracked only (no target): "tracking, no target". */
export function targetText(goal: GoalRow, status: GoalStatus, now: number) {
  if (goal.targetHours === null) return copy.goals.tracking;
  return goal.deadline
    ? fill(copy.goals.byTarget, { h: goal.targetHours, date: dmmm(goal.deadline) }) + daysNote(goal.deadline, status, now)
    : fill(copy.goals.hoursTarget, { h: goal.targetHours });
}

/** T4's goal card: the deadline alone. */
export function deadlineText(deadline: string | null, status: GoalStatus | null, now: number) {
  return deadline ? fill(copy.done.goalBy, { date: dmmm(deadline) }) + daysNote(deadline, status, now) : copy.done.goalNoDeadline;
}

/** The tasks page's goal header: hours so far, the target and the deadline. */
export function tasksGoalText(goal: GoalRow, hours: number, status: GoalStatus, now: number) {
  const done = Math.floor(hours);
  if (goal.targetHours === null) return fill(copy.tasks.goalSoFar, { h: done });
  return goal.deadline
    ? fill(copy.tasks.goalHoursBy, { done, target: goal.targetHours, date: dmmm(goal.deadline) }) + daysNote(goal.deadline, status, now)
    : fill(copy.tasks.goalHoursOpen, { done, target: goal.targetHours });
}
