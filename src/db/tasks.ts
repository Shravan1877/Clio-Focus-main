// Tasks (v1.1, docs/spec/08-data.md 8.T): the old subjects table with a goal and a round count. Id 1 is the
// no-task row ("just focus"): never listed, struck, edited or deleted. Rules live in src/core/tasks.ts (pure).
import type { GoalKind, TaskRow } from '../core/types';
import { getDb } from './db';

type Raw = {
  id: number; title: string; goal_kind: GoalKind | null; rounds_planned: number | null; rounds_done: number;
  done_at: number | null; created_at: number; archived: number; deleted_at: number | null;
};
const COLS = 'id, title, goal_kind, rounds_planned, rounds_done, done_at, created_at, archived, deleted_at';
const toRow = (r: Raw): TaskRow => ({
  id: r.id, title: r.title, goalKind: r.goal_kind, roundsPlanned: r.rounds_planned, roundsDone: r.rounds_done,
  doneAt: r.done_at, createdAt: r.created_at, archived: r.archived === 1, deletedAt: r.deleted_at,
});

/** Every task the user can see (open, struck, archived), not deleted, not "just focus". Oldest first. */
export async function listTasks() {
  const db = await getDb();
  const rows = await db.getAllAsync<Raw>(`SELECT ${COLS} FROM tasks WHERE deleted_at IS NULL AND id != 1 ORDER BY created_at, id`);
  return rows.map(toRow);
}

/** Every row, deleted and "just focus" included (S1 names old sessions). */
export async function allTasks() {
  const db = await getDb();
  const rows = await db.getAllAsync<Raw>(`SELECT ${COLS} FROM tasks ORDER BY id`);
  return rows.map(toRow);
}

export async function getTask(id: number) {
  const db = await getDb();
  const r = await db.getFirstAsync<Raw>(`SELECT ${COLS} FROM tasks WHERE id = ?`, id);
  return r ? toRow(r) : null;
}

export async function addTask(o: { title: string; goalKind: GoalKind | null; roundsPlanned: number | null }, now: number, deviceId: string) {
  const db = await getDb();
  const r = await db.runAsync(
    `INSERT INTO tasks (title, goal_kind, rounds_planned, rounds_done, created_at, updated_at, device_id)
     VALUES (?, ?, ?, 0, ?, ?, ?)`,
    o.title, o.goalKind, o.roundsPlanned, now, now, deviceId);
  return r.lastInsertRowId;
}

/** Writes an edited row (already checked by applyEdit in src/core/tasks.ts). Never id 1. */
export async function saveTask(t: TaskRow, now: number) {
  if (t.id === 1) return;
  const db = await getDb();
  await db.runAsync(
    `UPDATE tasks SET title = ?, goal_kind = ?, rounds_planned = ?, done_at = ?, archived = ?, updated_at = ?, dirty = 1
     WHERE id = ?`,
    t.title, t.goalKind, t.roundsPlanned, t.doneAt, t.archived ? 1 : 0, now, t.id);
}

/** Soft delete: the row stays so its sessions keep their task (S1, goals). */
export async function deleteTask(id: number, now: number) {
  if (id === 1) return;
  const db = await getDb();
  await db.runAsync('UPDATE tasks SET deleted_at = ?, updated_at = ?, dirty = 1 WHERE id = ?', now, now, id);
}

export async function archiveTask(id: number, now: number) {
  if (id === 1) return;
  const db = await getDb();
  await db.runAsync('UPDATE tasks SET archived = 1, updated_at = ?, dirty = 1 WHERE id = ?', now, id);
}

/** Tasks struck before `dayStartMs` (an earlier day) are archived. Run on app open. */
export async function archiveStruckBefore(dayStartMs: number, now: number) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE tasks SET archived = 1, updated_at = ?, dirty = 1 WHERE archived = 0 AND done_at IS NOT NULL AND done_at < ? AND id != 1',
    now, dayStartMs);
}

/**
 * A completed round on task `id`: rounds_done + 1, and the strike (done_at) when the round count is reached.
 * Never for id 1, never for failed rounds. Returns the row after it (null for id 1 or a missing row).
 */
export async function countRound(id: number, endedAt: number) {
  if (id === 1) return null;
  const db = await getDb();
  await db.runAsync(
    `UPDATE tasks SET
       done_at = CASE WHEN done_at IS NULL AND rounds_planned IS NOT NULL AND rounds_done + 1 >= rounds_planned
                      THEN ? ELSE done_at END,
       rounds_done = rounds_done + 1, updated_at = ?, dirty = 1
     WHERE id = ?`,
    endedAt, endedAt, id);
  return getTask(id);
}
