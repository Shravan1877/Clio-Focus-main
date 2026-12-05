// Streak and achievement records (migration 2). Insert-only events with deterministic ids, so a repeat is a no-op.
// Rows are never deleted (deleted_at, the kit's record rules); reads skip deleted ones.
import { ID_NAMESPACE, RECORD_APP } from '../config';
import { uuidv5 } from '../core/uuid';
import { getDb } from './db';

export type StreakKind = 'day_hit' | 'freeze_earned' | 'freeze_used';
export interface StreakEvent { kind: StreakKind; day: string }

export async function listStreakEvents(): Promise<StreakEvent[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ kind: StreakKind; local_day: string }>(
    'SELECT kind, local_day FROM streak_events WHERE deleted_at IS NULL ORDER BY local_day');
  return rows.map((r) => ({ kind: r.kind, day: r.local_day }));
}

export async function addStreakEvent(o: { kind: StreakKind; day: string; at: number; deviceId: string; goalMin?: number }) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO streak_events (id, app, kind, local_day, goal_min, created_at, updated_at, device_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    uuidv5(`${o.kind}:${o.day}`, ID_NAMESPACE), RECORD_APP, o.kind, o.day, o.goalMin ?? null, o.at, o.at, o.deviceId);
}

export async function listAchievementKeys(): Promise<Set<string>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string }>('SELECT key FROM achievements WHERE deleted_at IS NULL');
  return new Set(rows.map((r) => r.key));
}

// Same id as the kit's achievement records: UUIDv5("achievement:" + key).
export async function addAchievement(o: { key: string; day: string; at: number; deviceId: string }) {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR IGNORE INTO achievements (id, app, key, local_day, created_at, updated_at, device_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    uuidv5(`achievement:${o.key}`, ID_NAMESPACE), RECORD_APP, o.key, o.day, o.at, o.at, o.deviceId);
}
