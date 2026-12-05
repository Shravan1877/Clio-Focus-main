// Daily goal, streaks and freezes (CLAUDE.md 21.4, docs/Cliocus-Gamification.md §6). Pure: no IO, no clock.
// Days are local "YYYY-MM-DD" strings. A session belongs to the local day it started on, in the timezone it was
// recorded in (its tz_offset_min), so moving timezones later doesn't move old days.
// Rules: a day counts when its focused minutes (every finished round, failed ones too: DESIGN §1.1) reach the
// daily goal. Streak = consecutive hit days. Every 7th hit day in a streak earns a freeze (hold at most 2).
// A missed day while a streak runs uses a freeze if one is held (the streak carries on, not counting that day);
// otherwise the streak breaks. Today is never a miss: it isn't over yet.
import type { SessionRow } from './types';

export const FREEZE_EVERY = 7;
export const FREEZE_MAX = 2;
const DAY_MS = 86_400_000;

// UTC arithmetic on day strings: no DST jumps.
const toUtc = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDay = (day: string, n: number) => fromUtc(toUtc(day) + n * DAY_MS);

// The local day a session started on, in the offset it was recorded with.
export const sessionDay = (s: Pick<SessionRow, 'startedAt' | 'tzOffsetMin'>) => fromUtc(s.startedAt + s.tzOffsetMin * 60_000);

// Focused seconds per local day (finished rounds only).
export function dayTotals(sessions: SessionRow[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of sessions) {
    if (s.outcome === 'running') continue;
    const d = sessionDay(s);
    m.set(d, (m.get(d) ?? 0) + s.focusedS);
  }
  return m;
}

// Days that just reached the daily goal and have no record yet. Only today and yesterday are checked (a round that
// started before midnight ends after it), so a later goal change never rewrites old days.
export function newHitDays(o: { sessions: SessionRow[]; goalMin: number; recorded: Set<string>; today: string }): string[] {
  const totals = dayTotals(o.sessions);
  return [addDay(o.today, -1), o.today].filter(
    (d) => !o.recorded.has(d) && (totals.get(d) ?? 0) >= o.goalMin * 60);
}

export interface StreakBreak { day: string; length: number }   // the first uncovered missed day, the streak it ended
export interface StreakResult {
  current: number;          // hit days in the running streak (today counts once hit)
  best: number;             // longest streak ever
  freezes: number;          // held now
  earned: string[];         // days a freeze was earned (the 7th, 14th… hit day of a streak)
  used: string[];           // missed days a freeze covered
  breaks: StreakBreak[];
}

export function computeStreak(hitDays: Iterable<string>, today: string): StreakResult {
  const hits = new Set(hitDays);
  const r: StreakResult = { current: 0, best: 0, freezes: 0, earned: [], used: [], breaks: [] };
  const sorted = [...hits].filter((d) => d <= today).sort();
  if (!sorted.length) return r;
  let streak = 0;
  for (let d = sorted[0]; d <= today; d = addDay(d, 1)) {
    if (hits.has(d)) {
      streak++;
      r.best = Math.max(r.best, streak);
      if (streak % FREEZE_EVERY === 0 && r.freezes < FREEZE_MAX) { r.freezes++; r.earned.push(d); }
    } else if (d === today) {
      break;                                   // today isn't over
    } else if (streak > 0) {
      if (r.freezes > 0) { r.freezes--; r.used.push(d); }
      else { r.breaks.push({ day: d, length: streak }); streak = 0; }
    } else {
      // no streak running: jump to the next hit day
      const next = sorted.find((x) => x > d);
      if (!next) break;
      d = addDay(next, -1);
    }
  }
  r.current = streak;
  return r;
}
