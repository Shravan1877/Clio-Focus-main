import type { Settings } from '../core/types';
import { getDb } from './db';

export const DEFAULT_SETTINGS: Settings = {
  onboarded: false, helloSeen: false, focusMin: 25, restMin: 5, longRestMin: 15, roundsBeforeLong: 4, graceS: 8,
  language: 'clean', theme: 'system', keepAwake: false, haptics: true, sounds: true, subjectId: 1, clionaLineDay: '',
  dailyGoalMin: 50, deviceId: '',
};

// Values are stored as JSON text; missing keys fall back to the defaults.
export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
  const s: Settings = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if (!(r.key in s)) continue;
    try { (s as unknown as Record<string, unknown>)[r.key] = JSON.parse(r.value); } catch { /* keep default */ }
  }
  return s;
}

export async function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', key, JSON.stringify(value));
}
