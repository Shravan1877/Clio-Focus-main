import { initialState } from '../core/engine';
import type { EngineSettings, TimerState } from '../core/types';
import { getDb } from './db';

// Returns the saved state (filled with any fields added since it was saved), or a fresh one.
export async function loadTimerState(s: EngineSettings): Promise<TimerState> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ json: string }>('SELECT json FROM timer_state WHERE id = 1');
  const fresh = initialState(s);
  if (!r) return fresh;
  try { return { ...fresh, ...JSON.parse(r.json) }; } catch { return fresh; }
}

export async function saveTimerState(t: TimerState) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO timer_state (id, json) VALUES (1, ?)', JSON.stringify(t));
}
