// Task rules (v1.1, docs/spec/13-goals.md 13.T2). Pure. A task is struck off only by the timer: when the completed
// rounds run on it reach its round count. No manual tick. Id 1 is "just focus" (no task).
import { TASK_ROUNDS_MAX, TASK_TITLE_MAX } from '../config';
import type { GoalKind, TaskRow } from './types';

export const NO_TASK = 1;

export const isOpen = (t: TaskRow) => t.id !== NO_TASK && t.doneAt === null && !t.archived && t.deletedAt === null;
export const isStruck = (t: TaskRow) => t.doneAt !== null;

/** A completed round on `t`. Id 1 never changes; a task with no round count never strikes. */
export function afterCompletedRound(t: TaskRow, endedAt: number): { roundsDone: number; doneAt: number | null; struck: boolean } {
  if (t.id === NO_TASK) return { roundsDone: t.roundsDone, doneAt: t.doneAt, struck: false };
  const roundsDone = t.roundsDone + 1;
  const struck = t.doneAt === null && t.roundsPlanned !== null && roundsDone >= t.roundsPlanned;
  return { roundsDone, doneAt: struck ? endedAt : t.doneAt, struck };
}

/**
 * The round counts the stepper allows. Never below rounds done; on an open task never below done + 1 (a strike
 * only comes from a round). A struck task may stay at done (still struck) or go higher (reopens).
 * null: nothing fits (4+ rounds done on an open task): the stepper is hidden.
 */
export function plannedRange(t: Pick<TaskRow, 'roundsDone' | 'doneAt'>): { min: number; max: number } | null {
  const min = Math.max(1, isStruck(t as TaskRow) ? t.roundsDone : t.roundsDone + 1);
  return min > TASK_ROUNDS_MAX ? null : { min, max: TASK_ROUNDS_MAX };
}

export const cleanTitle = (title: string) => title.trim().replace(/\s+/g, ' ');
export const titleOk = (title: string) => {
  const c = cleanTitle(title);
  return c.length >= 1 && c.length <= TASK_TITLE_MAX;
};

export type TaskEdit = { title?: string; goalKind?: GoalKind | null; roundsPlanned?: number | null };

/**
 * An edit from the task sheet. Title trimmed (1–40) else null (rejected); rounds clamped to plannedRange; raising
 * rounds above done on a struck task reopens it. An edit never strikes a task.
 */
export function applyEdit(t: TaskRow, e: TaskEdit): TaskRow | null {
  if (t.id === NO_TASK) return null;
  const next = { ...t };
  if (e.title !== undefined) {
    if (!titleOk(e.title)) return null;
    next.title = cleanTitle(e.title);
  }
  if (e.goalKind !== undefined) next.goalKind = e.goalKind;
  if (e.roundsPlanned !== undefined && e.roundsPlanned !== null) {
    const r = plannedRange(t);
    if (r) {
      next.roundsPlanned = Math.min(r.max, Math.max(r.min, Math.round(e.roundsPlanned)));
      if (isStruck(t) && next.roundsPlanned > t.roundsDone) { next.doneAt = null; next.archived = false; }
    }
  }
  return next;
}

/** A new task's checked fields, or null. Rounds 1..4 (default 1). */
export function newTask(title: string, goalKind: GoalKind | null, rounds = 1) {
  if (!titleOk(title)) return null;
  return { title: cleanTitle(title), goalKind, roundsPlanned: Math.min(TASK_ROUNDS_MAX, Math.max(1, Math.round(rounds))) };
}

/** ●●○○: `planned` dots, the first `done` filled. [] when there's no round count. */
export function dots(done: number, planned: number | null): boolean[] {
  if (planned === null) return [];
  return Array.from({ length: planned }, (_, i) => i < done);
}

/** The goal a task's rounds count toward: its own kind if that goal is active, else the win goal (or null). */
export function goalFor(t: Pick<TaskRow, 'id' | 'goalKind'> | null, activeKinds: GoalKind[]): GoalKind | null {
  const win = activeKinds[0] ?? null;
  if (!t || t.id === NO_TASK || t.goalKind === null || !activeKinds.includes(t.goalKind)) return win;
  return t.goalKind;
}

/**
 * TS1's list (mockup): open tasks grouped by goal (win goal first; no goal or an inactive goal → the win goal's
 * group; oldest first; empty groups left out), then the tasks struck today (newest first). Deleted, archived and
 * earlier-struck tasks don't show ("done today" empties at midnight).
 */
export function groupTasks(tasks: TaskRow[], activeKinds: GoalKind[], todayStart: number) {
  const open = tasks.filter(isOpen).sort((a, b) => a.createdAt - b.createdAt || a.id - b.id);
  const kinds = activeKinds.length ? activeKinds : [null];
  const groups = kinds
    .map((kind) => ({ kind, tasks: open.filter((t) => goalFor(t, activeKinds) === kind) }))
    .filter((g) => g.tasks.length > 0);
  const doneToday = tasks
    .filter((t) => t.id !== NO_TASK && t.deletedAt === null && !t.archived && t.doneAt !== null && t.doneAt >= todayStart)
    .sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
  return { groups, doneToday };
}

export const openCount = (tasks: TaskRow[]) => tasks.filter(isOpen).length;
