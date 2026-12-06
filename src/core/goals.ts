// Goals (CLAUDE.md 13, deadlines: Sravan, 6 Dec 2026). Pure: no IO.
// A goal is a kind, a target in hours and an optional deadline (the end of that local day). Its status:
// tracked (no target), active, won (reached the target in time; never flips back), failed (the deadline day ended
// short of the target; stays failed, reaching the target later doesn't revive it).
import { localDay } from './format';
import { goalFor } from './tasks';
import type { GoalKind, GoalRow, SessionRow, TaskRow } from './types';

const DAY_MS = 86_400_000;

export type GoalStatus = 'tracked' | 'active' | 'won' | 'failed';

// start of the day after `dateStr`, local time: the deadline's end (exclusive). Date() handles DST days.
export function endOfDay(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d + 1).getTime();
}

/** The moment a goal's time is up (end of its deadline day), or Infinity with no deadline. */
export const deadlineEnd = (goal: Pick<GoalRow, 'deadline'>) => (goal.deadline ? endOfDay(goal.deadline) : Infinity);

/** Tomorrow, local: the earliest deadline that can be set. */
export function minDeadline(now: number) {
  const d = new Date(now);
  return localDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12).getTime());
}

/**
 * Status from the stored flags and the hours toward the goal (goalHours: rounds started from created_at up to the end
 * of the deadline day). `openRoundStartedAt`: a focus round still running (or paused) that started before the
 * deadline's end can still count, so the goal isn't failed until it ends.
 */
export function goalStatus(goal: GoalRow, hours: number, now: number, openRoundStartedAt: number | null = null): GoalStatus {
  if (goal.targetHours === null) return 'tracked';
  if (goal.wonAt !== null) return 'won';
  if (goal.failedAt !== null) return 'failed';
  if (hours >= goal.targetHours) return 'won';
  const end = deadlineEnd(goal);
  if (now >= end && !(openRoundStartedAt !== null && openRoundStartedAt < end)) return 'failed';
  return 'active';
}

/** What an evaluation must record: a new win (won_at) or a new failure (failed_at). */
export function evaluateGoal(goal: GoalRow, hours: number, now: number, openRoundStartedAt: number | null = null) {
  const status = goalStatus(goal, hours, now, openRoundStartedAt);
  return {
    status,
    justWon: status === 'won' && goal.wonAt === null,
    justFailed: status === 'failed' && goal.failedAt === null,
  };
}

/** A goal that can't change any more: the editor replaces it (new row from now) instead of editing it. */
export const isFinished = (goal: GoalRow, hours: number, now: number) => {
  const s = goalStatus(goal, hours, now);
  return s === 'won' || s === 'failed';
};

/** Failed and G1 hasn't shown it yet (G1 sets missed_seen when it does). */
export const isMissed = (goal: GoalRow, hours: number, now: number) =>
  goalStatus(goal, hours, now) === 'failed' && !goal.missedSeen;

// After a completed round on this goal: a win, or the next 25/50/75 milestone. A won or failed goal gets neither.
export function checkGoal(o: { goal: GoalRow; doneHBefore: number; doneHAfter: number; now: number }):
  { milestone: 0 | 25 | 50 | 75 | null; justWon: boolean } {
  const { goal, doneHAfter } = o;
  if (!goal.targetHours || goal.wonAt !== null || goal.failedAt !== null) return { milestone: null, justWon: false };
  // hours only count rounds started by the end of the deadline day, so reaching the target here is in time
  if (doneHAfter >= goal.targetHours) return { milestone: null, justWon: true };
  const pct = doneHAfter / goal.targetHours * 100;
  const milestone = ([75, 50, 25] as const).find((m) => m <= pct && m > goal.lastMilestone) ?? null;
  return { milestone, justWon: false };
}

// focused hours since the goal was created, up to the end of the deadline day (no deadline: no end)
export function progressHours(goal: GoalRow, sessions: Pick<SessionRow, 'startedAt' | 'focusedS' | 'outcome'>[]) {
  const until = deadlineEnd(goal);
  const s = sessions
    .filter((x) => x.outcome !== 'running' && x.startedAt >= goal.createdAt && x.startedAt < until)
    .reduce((acc, x) => acc + x.focusedS, 0);
  return s / 3600;
}

/**
 * Hours toward `goal` by task (v1.1, docs/spec/13-goals.md 13.T): a finished round counts toward the goal of the
 * task it ran on; "just focus", a task with no goal, an inactive goal kind or an unknown task → the win goal
 * (activeKinds[0]). Same window as progressHours.
 */
export function goalHours(
  goal: GoalRow,
  sessions: Pick<SessionRow, 'startedAt' | 'focusedS' | 'outcome' | 'taskId'>[],
  tasks: Pick<TaskRow, 'id' | 'goalKind'>[],
  activeKinds: GoalKind[],
) {
  const byId = new Map(tasks.map((t) => [t.id, t]));
  return progressHours(goal, sessions.filter((x) => goalFor(byId.get(x.taskId) ?? null, activeKinds) === goal.kind));
}

/** The active goal a round on this task counts toward (13.T). */
export function goalOfTask(task: Pick<TaskRow, 'id' | 'goalKind'> | null, goals: GoalRow[]) {
  const kind = goalFor(task, goals.map((g) => g.kind));
  return goals.find((g) => g.kind === kind) ?? null;
}

// whole days from today (local) to a date
export function daysLeft(dateStr: string, now: number) {
  const [ty, tm, td] = dateStr.split('-').map(Number);
  const [y, m, d] = localDay(now).split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(y, m - 1, d)) / DAY_MS);
}

// ── the goal editor (O3, Sravan 6 Dec 2026) ──

export interface GoalDraft { kind: GoalKind; targetHours: number; deadline: string | null }

export const TARGET_HOURS = { min: 5, max: 500, step: 5 } as const;

/** A draft the editor may save: hours 5–500 in steps of 5; a deadline at least tomorrow, or the one it already has. */
export function draftOk(d: GoalDraft, now: number, current: GoalRow | null) {
  const h = d.targetHours;
  if (!(h >= TARGET_HOURS.min && h <= TARGET_HOURS.max && h % TARGET_HOURS.step === 0)) return false;
  if (d.deadline === null) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.deadline)) return false;
  return d.deadline >= minDeadline(now) || (current !== null && current.deadline === d.deadline);
}

export type GoalSavePlan =
  | { op: 'update'; id: number; draft: GoalDraft; isWin: boolean; resetMilestone: boolean }
  | { op: 'insert'; draft: GoalDraft; isWin: boolean }
  | { op: 'close'; id: number };

/**
 * What saving the editor does (drafts in pick order: [0] is the win goal). An active (or tracked) goal of a picked
 * kind is edited in place: same row and created_at, so its hours carry on (a new target resets the milestones).
 * A won or failed goal is closed and a new one starts from now ("set the next one" / "try again": restart).
 * Kinds no longer picked are closed.
 */
export function planGoalSave(drafts: GoalDraft[], current: { goal: GoalRow; hours: number }[], now: number): GoalSavePlan[] {
  const plan: GoalSavePlan[] = [];
  const kept = new Set<number>();
  drafts.forEach((draft, i) => {
    const cur = current.find((c) => c.goal.kind === draft.kind);
    if (cur && !isFinished(cur.goal, cur.hours, now)) {
      kept.add(cur.goal.id);
      plan.push({ op: 'update', id: cur.goal.id, draft, isWin: i === 0, resetMilestone: cur.goal.targetHours !== draft.targetHours });
    } else plan.push({ op: 'insert', draft, isWin: i === 0 });
  });
  for (const c of current) if (!kept.has(c.goal.id)) plan.unshift({ op: 'close', id: c.goal.id });
  return plan;
}
