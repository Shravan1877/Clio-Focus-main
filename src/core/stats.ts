import { hour12 } from './format';
import type { SessionRow } from './types';

const HOUR_MS = 3_600_000;

type StatSession = Pick<SessionRow, 'startedAt' | 'focusedS' | 'tzOffsetMin' | 'subjectId'>;

// minutes per [weekday Mon=0][local hour]; pauses ignored
export function heatmap(sessions: StatSession[], fromMs: number, toMs: number): number[][] {
  const map = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
  for (const s of sessions) {
    const start = Math.max(s.startedAt, fromMs);
    const end = Math.min(s.startedAt + s.focusedS * 1000, toMs);
    if (end <= start) continue;
    const shift = s.tzOffsetMin * 60_000;
    let cur = start + shift;
    const last = end + shift;
    while (cur < last) {
      const next = Math.min(last, (Math.floor(cur / HOUR_MS) + 1) * HOUR_MS);
      const d = new Date(cur);
      map[(d.getUTCDay() + 6) % 7][d.getUTCHours()] += (next - cur) / 60_000;
      cur = next;
    }
  }
  return map;
}

// "9 pm", or '' when the map is empty
export function bestHour(map: number[][]) {
  let best = -1;
  let bestMin = 0;
  for (let h = 0; h < 24; h++) {
    const sum = map.reduce((acc, row) => acc + row[h], 0);
    if (sum > bestMin) { bestMin = sum; best = h; }
  }
  return best < 0 ? '' : hour12(best);
}

export const longest = (sessions: StatSession[]) => sessions.reduce((m, s) => Math.max(m, s.focusedS), 0);

export const total = (sessions: StatSession[]) => sessions.reduce((acc, s) => acc + s.focusedS, 0);

// seconds per subject, desc, top 5
export function bySubject(sessions: StatSession[]): { subjectId: number; seconds: number }[] {
  const sums = new Map<number, number>();
  for (const s of sessions) sums.set(s.subjectId, (sums.get(s.subjectId) ?? 0) + s.focusedS);
  return [...sums]
    .map(([subjectId, seconds]) => ({ subjectId, seconds }))
    .sort((a, b) => b.seconds - a.seconds)
    .slice(0, 5);
}
