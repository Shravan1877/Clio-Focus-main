import { hour12 } from './format';
import type { SessionRow } from './types';

const HOUR_MS = 3_600_000;

type StatSession = Pick<SessionRow, 'startedAt' | 'focusedS' | 'tzOffsetMin' | 'subjectId'>;
export type Range = 'week' | 'month' | 'all';

// local midnight of the Monday of this week
export function weekStart(now: number) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.getTime();
}

// local midnight of the 1st of this month
export function monthStart(now: number) {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

// week = this week, month = this month, all = from the first session (or now when there is none)
export function rangeFrom(range: Range, now: number, firstStartedAt: number | null) {
  if (range === 'week') return weekStart(now);
  if (range === 'month') return monthStart(now);
  return firstStartedAt ?? now;
}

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

// how many of each weekday (Mon=0) the local days from fromMs to toMs contain
export function weekdayCounts(fromMs: number, toMs: number) {
  const counts = new Array<number>(7).fill(0);
  const d = new Date(fromMs);
  d.setHours(0, 0, 0, 0);
  while (d.getTime() <= toMs) {
    counts[(d.getDay() + 6) % 7] += 1;
    d.setDate(d.getDate() + 1);
  }
  return counts;
}

// month and all show the average per weekday-hour (DESIGN §10.23)
export function averageHeatmap(map: number[][], fromMs: number, toMs: number) {
  const counts = weekdayCounts(fromMs, toMs);
  return map.map((row, d) => row.map((v) => (counts[d] ? v / counts[d] : 0)));
}

// ramp step 0–4 per cell: 0 = no focus, 1–4 = quarters of the user's own non-zero cells (§5.4)
export function heatLevels(map: number[][]): number[][] {
  const sorted = map.flat().filter((v) => v > 0).sort((a, b) => a - b);
  const n = sorted.length;
  return map.map((row) => row.map((v) => {
    if (v <= 0) return 0;
    let idx = n - 1;
    while (idx > 0 && sorted[idx] > v) idx--;
    return Math.max(1, Math.ceil((4 * (idx + 1)) / n));
  }));
}

const hourSums = (map: number[][]) =>
  Array.from({ length: 24 }, (_, h) => map.reduce((acc, row) => acc + row[h], 0));

// "9 pm", or '' when the map is empty
export function bestHour(map: number[][]) {
  let best = -1;
  let bestMin = 0;
  hourSums(map).forEach((sum, h) => { if (sum > bestMin) { bestMin = sum; best = h; } });
  return best < 0 ? '' : hour12(best);
}

// the hour with the least focus between the first and last hours the user studies (S1 peek); '' when
// there are fewer than 3 hours in that span
export function weakHour(map: number[][]) {
  const sums = hourSums(map);
  const first = sums.findIndex((v) => v > 0);
  const last = 23 - [...sums].reverse().findIndex((v) => v > 0);
  if (first < 0 || last - first < 2) return '';
  let weak = first;
  for (let h = first; h <= last; h++) if (sums[h] < sums[weak]) weak = h;
  return hour12(weak);
}

export const longest = (sessions: StatSession[]) => sessions.reduce((m, s) => Math.max(m, s.focusedS), 0);

export const total = (sessions: StatSession[]) => sessions.reduce((acc, s) => acc + s.focusedS, 0);

// seconds per subject, desc: the top 3, then one "others" row (subjectId null) if there are more
export function bySubject(sessions: StatSession[]): { subjectId: number | null; seconds: number }[] {
  const sums = new Map<number, number>();
  for (const s of sessions) sums.set(s.subjectId, (sums.get(s.subjectId) ?? 0) + s.focusedS);
  const rows: { subjectId: number | null; seconds: number }[] = [...sums]
    .map(([subjectId, seconds]) => ({ subjectId, seconds }))
    .sort((a, b) => b.seconds - a.seconds);
  if (rows.length <= 3) return rows;
  const others = rows.slice(3).reduce((acc, r) => acc + r.seconds, 0);
  return [...rows.slice(0, 3), { subjectId: null, seconds: others }];
}

const shiftedDay = (ms: number, tzOffsetMin: number) => new Date(ms + tzOffsetMin * 60_000).toISOString().slice(0, 10);

// The shelf (§10.25): one column per local day from fromMs to toMs, oldest first, each with the number of
// completed rounds (1 mini book each) started that day.
export function shelfDays(
  sessions: (StatSession & Pick<SessionRow, 'outcome'>)[], fromMs: number, toMs: number,
): { day: string; weekday: number; stacks: number }[] {
  const perDay = new Map<string, number>();
  for (const s of sessions) {
    if (s.outcome !== 'completed') continue;
    const day = shiftedDay(s.startedAt, s.tzOffsetMin);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const out: { day: string; weekday: number; stacks: number }[] = [];
  const d = new Date(fromMs);
  d.setHours(0, 0, 0, 0);
  for (let guard = 0; d.getTime() <= toMs && guard < 3660; guard++) {
    const day = shiftedDay(d.getTime(), -d.getTimezoneOffset());
    out.push({ day, weekday: (d.getDay() + 6) % 7, stacks: perDay.get(day) ?? 0 });
    d.setDate(d.getDate() + 1);
  }
  return out;
}
