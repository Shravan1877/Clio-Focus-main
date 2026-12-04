import { getDb, midnight } from './db';

export async function addLeave(sessionId: number, leftAt: number, backAt: number | null, counted: boolean) {
  const db = await getDb();
  await db.runAsync('INSERT INTO leaves (session_id, left_at, back_at, counted) VALUES (?, ?, ?, ?)',
    sessionId, leftAt, backAt, counted ? 1 : 0);
}

export async function uncountLastLeave(sessionId: number) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE leaves SET counted = 0 WHERE id = (SELECT id FROM leaves WHERE session_id = ? ORDER BY left_at DESC LIMIT 1)',
    sessionId);
}

export async function countLeavesToday(now: number) {
  const db = await getDb();
  const r = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM leaves WHERE counted = 1 AND left_at >= ?', midnight(now));
  return r?.n ?? 0;
}
