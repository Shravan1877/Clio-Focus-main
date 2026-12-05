// The 17 Cliocus achievements (CLAUDE.md 21.4, docs/cosmetics/achievements.cliocus.json). Pure.
// Cliocus decides when one is earned; the cosmetics kit decides the prize (Phase 8). Keys must match the catalog's
// `unlock` fields exactly: never rename one.
// Counting (decided for now, PHASES Decisions log): hours = focused time of every finished round (failed rounds'
// minutes count, DESIGN §1.1); sessions = completed rounds; abandoned = a round that failed after grace (`left`)
// or was given up (`cancelled`); speedrun = an abandoned round with under a minute focused.
import { copy, fill } from '../copy';
import type { StreakResult } from './streak';
import type { SessionRow } from './types';

export const ACHIEVEMENT_KEYS = [
  'cliocus_first_daily_goal', 'cliocus_streak_7', 'cliocus_streak_break_8', 'cliocus_first_freeze',
  'cliocus_hours_1', 'cliocus_hours_10', 'cliocus_hours_50', 'cliocus_hours_100', 'cliocus_hours_500',
  'cliocus_sessions_10', 'cliocus_sessions_50', 'cliocus_sessions_250', 'cliocus_sessions_1000',
  'cliocus_abandon_first', 'cliocus_abandon_10', 'cliocus_abandon_50', 'cliocus_speedrun_fail',
] as const;
export type AchievementKey = (typeof ACHIEVEMENT_KEYS)[number];

export const STREAK_KEY_DAYS = 7;
export const BREAK_KEY_DAYS = 8;
export const SPEEDRUN_S = 60;
const HOURS = [1, 10, 50, 100, 500] as const;
const SESSIONS = [10, 50, 250, 1000] as const;
const ABANDONS = [[1, 'cliocus_abandon_first'], [10, 'cliocus_abandon_10'], [50, 'cliocus_abandon_50']] as const;

// The counts every achievement is judged on (finished rounds only).
export function achievementCounts(sessions: SessionRow[]) {
  const done = sessions.filter((s) => s.outcome !== 'running');
  return {
    focusedS: done.reduce((a, s) => a + s.focusedS, 0),
    completed: done.filter((s) => s.outcome === 'completed').length,
    abandoned: done.filter((s) => s.outcome === 'left' || s.outcome === 'cancelled'),
  };
}

// Every achievement the records earn right now (in ACHIEVEMENT_KEYS order).
export function earnedAchievements(o: { sessions: SessionRow[]; hitDays: number; streak: StreakResult }): AchievementKey[] {
  const out = new Set<AchievementKey>();
  const { focusedS, completed, abandoned } = achievementCounts(o.sessions);

  if (o.hitDays > 0) out.add('cliocus_first_daily_goal');
  if (o.streak.best >= STREAK_KEY_DAYS) out.add('cliocus_streak_7');
  if (o.streak.breaks.some((b) => b.length >= BREAK_KEY_DAYS)) out.add('cliocus_streak_break_8');
  if (o.streak.used.length > 0) out.add('cliocus_first_freeze');
  for (const h of HOURS) if (focusedS >= h * 3600) out.add(`cliocus_hours_${h}`);
  for (const n of SESSIONS) if (completed >= n) out.add(`cliocus_sessions_${n}`);
  for (const [n, key] of ABANDONS) if (abandoned.length >= n) out.add(key);
  if (abandoned.some((s) => s.focusedS < SPEEDRUN_S)) out.add('cliocus_speedrun_fail');
  return ACHIEVEMENT_KEYS.filter((k) => out.has(k));
}

// Each key fires once ever: only the ones not on record yet.
export const newAchievements = (earned: AchievementKey[], have: Set<string>) => earned.filter((k) => !have.has(k));

// What the kit's reveal shows (PHASES 8.3): the clean description unless Clio's language is spicy.
export function achievementText(key: AchievementKey, language: 'clean' | 'spicy') {
  const a = copy.achievements[key];
  return { title: a.title, description: language === 'spicy' && a.spicy ? a.spicy : a.description };
}

export interface WardrobeGoal { text: string; current?: number; target?: number }

// Goal and progress under each locked wardrobe prize (PHASES 8.4), from the same counts as the achievements.
// Fail prizes (abandons, speedrun, Rest in Pieces) get no goal: they're jokes, not targets (CLAUDE 21.4).
export function wardrobeGoals(o: { sessions: SessionRow[]; streak: number }): Partial<Record<AchievementKey, WardrobeGoal>> {
  const { focusedS, completed } = achievementCounts(o.sessions);
  const w = copy.wardrobe;
  const out: Partial<Record<AchievementKey, WardrobeGoal>> = {
    cliocus_first_daily_goal: { text: w.firstDailyGoal },
    cliocus_streak_7: { text: fill(w.streak, { n: STREAK_KEY_DAYS }), current: Math.min(o.streak, STREAK_KEY_DAYS), target: STREAK_KEY_DAYS },
    cliocus_first_freeze: { text: w.freeze },
  };
  for (const h of HOURS) {
    out[`cliocus_hours_${h}`] = { text: h === 1 ? w.hour : fill(w.hours, { n: h }),
      current: Math.min(Math.floor(focusedS / 3600), h), target: h };
  }
  for (const n of SESSIONS) out[`cliocus_sessions_${n}`] = { text: fill(w.rounds, { n }), current: Math.min(completed, n), target: n };
  return out;
}
