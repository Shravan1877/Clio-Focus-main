import type { Outcome, SessionRow, TaskRow } from '../core/types';
import { getDb, midnight } from './db';
import { countRound } from './tasks';

type Raw = {
  id: number; started_at: number; tz_offset_min: number; planned_s: number; focused_s: number;
  ended_at: number | null; outcome: Outcome; excuse_used: number; task_id: number;
};
const toRow = (r: Raw): SessionRow => ({
  id: r.id, startedAt: r.started_at, tzOffsetMin: r.tz_offset_min, plannedS: r.planned_s, focusedS: r.focused_s,
  endedAt: r.ended_at, outcome: r.outcome, excuseUsed: r.excuse_used === 1, taskId: r.task_id,
});

export async function createSession(o: { startedAt: number; plannedS: number; taskId: number }) {
  const db = await getDb();
  const tz = -new Date(o.startedAt).getTimezoneOffset();
  const r = await db.runAsync(
    `INSERT INTO sessions (started_at, tz_offset_min, planned_s, outcome, task_id) VALUES (?, ?, ?, 'running', ?)`,
    o.startedAt, tz, o.plannedS, o.taskId);
  return r.lastInsertRowId;
}

export async function finishSession(id: number, outcome: Outcome, focusedS: number, endedAt: number) {
  const db = await getDb();
  await db.runAsync('UPDATE sessions SET outcome = ?, focused_s = ?, ended_at = ? WHERE id = ?', outcome, focusedS, endedAt, id);
}

export async function reopenSession(id: number) {
  const db = await getDb();
  await db.runAsync(`UPDATE sessions SET outcome = 'running', ended_at = NULL, excuse_used = 1 WHERE id = ?`, id);
}

export async function getSession(id: number) {
  const db = await getDb();
  const r = await db.getFirstAsync<Raw>('SELECT * FROM sessions WHERE id = ?', id);
  return r ? toRow(r) : null;
}

export async function listSessions(fromMs: number, toMs: number) {
  const db = await getDb();
  const rows = await db.getAllAsync<Raw>(
    `SELECT * FROM sessions WHERE outcome != 'running' AND started_at >= ? AND started_at < ? ORDER BY started_at`, fromMs, toMs);
  return rows.map(toRow);
}

export async function lastFinishedSession() {
  const db = await getDb();
  const r = await db.getFirstAsync<Raw>(`SELECT * FROM sessions WHERE outcome != 'running' ORDER BY ended_at DESC LIMIT 1`);
  return r ? toRow(r) : null;
}

const count = async (sql: string, ...args: number[]) => {
  const db = await getDb();
  const r = await db.getFirstAsync<{ n: number | null }>(sql, ...args);
  return r?.n ?? 0;
};

export const countSessions = () => count('SELECT COUNT(*) AS n FROM sessions');
export const countCompleted = () => count(`SELECT COUNT(*) AS n FROM sessions WHERE outcome = 'completed'`);
export const sumFocusedSince = (ms: number) =>
  count(`SELECT SUM(focused_s) AS n FROM sessions WHERE outcome != 'running' AND started_at >= ?`, ms);
export const focusedToday = (now: number) => sumFocusedSince(midnight(now));
export const countCompletedToday = (now: number) =>
  count(`SELECT COUNT(*) AS n FROM sessions WHERE outcome = 'completed' AND ended_at >= ?`, midnight(now));

// Moves a running round to another task (the chip changed mid-focus).
export async function setSessionTask(id: number, taskId: number) {
  const db = await getDb();
  await db.runAsync('UPDATE sessions SET task_id = ? WHERE id = ?', taskId, id);
}

/**
 * A round that completed: the session is finished and, in the same transaction, the round is counted on the task
 * it ran on (docs/spec/11-timer-store.md 11.T). Returns that task after the count (null for "just focus").
 */
export async function finishCompletedRound(id: number, focusedS: number, endedAt: number): Promise<TaskRow | null> {
  const db = await getDb();
  let task: TaskRow | null = null;
  await db.withTransactionAsync(async () => {
    await db.runAsync(`UPDATE sessions SET outcome = 'completed', focused_s = ?, ended_at = ? WHERE id = ?`, focusedS, endedAt, id);
    const r = await db.getFirstAsync<{ task_id: number }>('SELECT task_id FROM sessions WHERE id = ?', id);
    if (r && r.task_id !== 1) task = await countRound(r.task_id, endedAt);
  });
  return task;
}
