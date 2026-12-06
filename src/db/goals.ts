import { evaluateGoal, GoalDraft, GoalStatus, goalHours, planGoalSave } from '../core/goals';
import type { GoalKind, GoalRow } from '../core/types';
import { getDb } from './db';
import { listSessions } from './sessions';
import { allTasks } from './tasks';

type Raw = {
  id: number; kind: GoalKind; is_win: number; target_hours: number | null; deadline: string | null;
  created_at: number; won_at: number | null; failed_at: number | null; closed_at: number | null;
  last_milestone: number; missed_seen: number;
};
const toRow = (r: Raw): GoalRow => ({
  id: r.id, kind: r.kind, isWin: r.is_win === 1, targetHours: r.target_hours, deadline: r.deadline,
  createdAt: r.created_at, wonAt: r.won_at, failedAt: r.failed_at, closedAt: r.closed_at,
  lastMilestone: r.last_milestone as GoalRow['lastMilestone'], missedSeen: r.missed_seen === 1,
});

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

/** The active goal won last (G2 shows it). */
export async function lastWonGoal() {
  const db = await getDb();
  const r = await db.getFirstAsync<Raw>(
    'SELECT * FROM goals WHERE closed_at IS NULL AND won_at IS NOT NULL ORDER BY won_at DESC, id DESC LIMIT 1');
  return r ? toRow(r) : null;
}

/** Every active goal with its hours so far, by task (13.T). */
export async function goalsWithHours(now: number) {
  const goals = await activeGoals();
  if (!goals.length) return [];
  const from = Math.min(...goals.map((g) => g.createdAt));
  const [sessions, tasks] = await Promise.all([listSessions(from, now + 1), allTasks()]);
  const kinds = goals.map((g) => g.kind);
  return goals.map((goal) => ({ goal, hours: goalHours(goal, sessions, tasks, kinds) }));
}

/**
 * Saves the goal editor (drafts in pick order: [0] is the win goal) in one transaction, per planGoalSave: active
 * goals edited in place (hours carry on), won / failed ones closed and started again from now, unpicked kinds closed.
 */
export async function saveGoals(drafts: GoalDraft[], now: number) {
  const current = await goalsWithHours(now);
  const plan = planGoalSave(drafts, current, now);
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (const p of plan) {
      if (p.op === 'close') await db.runAsync('UPDATE goals SET closed_at = ? WHERE id = ?', now, p.id);
      else if (p.op === 'update') {
        await db.runAsync(
          `UPDATE goals SET is_win = ?, target_hours = ?, deadline = ?${p.resetMilestone ? ', last_milestone = 0' : ''} WHERE id = ?`,
          p.isWin ? 1 : 0, p.draft.targetHours, p.draft.deadline, p.id);
      } else {
        await db.runAsync(
          'INSERT INTO goals (kind, is_win, target_hours, deadline, created_at) VALUES (?, ?, ?, ?, ?)',
          p.draft.kind, p.isWin ? 1 : 0, p.draft.targetHours, p.draft.deadline, now);
      }
    }
  });
}

export async function setWon(id: number, at: number) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET won_at = ? WHERE id = ? AND won_at IS NULL', at, id);
}

export async function setFailed(id: number, at: number) {
  const db = await getDb();
  await db.runAsync('UPDATE goals SET failed_at = ? WHERE id = ? AND failed_at IS NULL AND won_at IS NULL', at, id);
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
  return (await goalsWithHours(now)).find((x) => x.goal.id === goal.id)?.hours ?? 0;
}

/**
 * Checks every active goal (after a round ends, on app open, on return, on the dev time-travel) and records new wins
 * and failures. `openRoundStartedAt`: the start of a focus round still running or paused (it can still count).
 */
export async function evaluateGoals(now: number, openRoundStartedAt: number | null = null):
  Promise<{ goal: GoalRow; hours: number; status: GoalStatus }[]> {
  const out: { goal: GoalRow; hours: number; status: GoalStatus }[] = [];
  for (const { goal, hours } of await goalsWithHours(now)) {
    const r = evaluateGoal(goal, hours, now, openRoundStartedAt);
    let g = goal;
    if (r.justWon) { await setWon(goal.id, now); g = { ...g, wonAt: now }; }
    if (r.justFailed) { await setFailed(goal.id, now); g = { ...g, failedAt: now }; }
    out.push({ goal: g, hours, status: r.status });
  }
  return out;
}
