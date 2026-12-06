import { goalHours } from '../core/goals';
import type { GoalKind, GoalRow } from '../core/types';
import { getDb } from './db';
import { listSessions } from './sessions';
import { allTasks } from './tasks';

type Raw = {
  id: number; kind: GoalKind; is_win: number; target_kind: 'hours' | 'exam_date' | null; target_hours: number | null;
  target_date: string | null; created_at: number; won_at: number | null; closed_at: number | null;
  last_milestone: number; missed_seen: number;
};
const toRow = (r: Raw): GoalRow => ({
  id: r.id, kind: r.kind, isWin: r.is_win === 1, targetKind: r.target_kind, targetHours: r.target_hours,
  targetDate: r.target_date, createdAt: r.created_at, wonAt: r.won_at, closedAt: r.closed_at,
  lastMilestone: r.last_milestone as GoalRow['lastMilestone'], missedSeen: r.missed_seen === 1,
});

export type WinTarget =
  | { kind: 'hours'; hours: number }
  | { kind: 'exam_date'; date: string; hours: number };

export async function activeGoals() {
  const db = await getDb();
  const rows = await db.getAllAsync<Raw>('SELECT * FROM goals WHERE closed_at IS NULL ORDER BY is_win DESC, id');
  return rows.map(toRow);
}

export async function winGoal() {
  const db = await getDb();
  const r = await db.getFirstAsync<Raw>('SELECT * FROM goals WHERE closed_at IS NULL AND is_win = 1');
  return r ? toRow(r) : null;
}

// Closes the old active goals and inserts the new ones. `now` is the creation time.
export async function replaceGoals(kinds: GoalKind[], winKind: GoalKind, target: WinTarget, now: number) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE goals SET closed_at = ? WHERE closed_at IS NULL', now);
    for (const k of kinds) {
      const win = k === winKind;
      await db.runAsync(
        'INSERT INTO goals (kind, is_win, target_kind, target_hours, target_date, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        k, win ? 1 : 0, win ? target.kind : null, win ? target.hours : null,
        win && target.kind === 'exam_date' ? target.date : null, now);
    }
  });
}

export async function setWon(id: number, at: number) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET won_at = ? WHERE id = ?', at, id);
}

export async function setMilestone(id: number, m: 25 | 50 | 75) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET last_milestone = ? WHERE id = ?', m, id);
}

export async function setMissedSeen(id: number) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET missed_seen = 1 WHERE id = ?', id);
}

/** Hours toward an active goal so far, by task (13.T). */
export async function loadGoalHours(goal: GoalRow, now: number) {
  const [sessions, tasks, goals] = await Promise.all([listSessions(goal.createdAt, now + 1), allTasks(), activeGoals()]);
  return goalHours(goal, sessions, tasks, goals.map((g) => g.kind));
}
