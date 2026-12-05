import achievementsDoc from '../../../docs/cosmetics/achievements.cliocus.json';
import catalog from '../../../docs/cosmetics/catalog.cliocus.json';
import { ACHIEVEMENT_KEYS, AchievementKey, earnedAchievements, newAchievements } from '../achievements';
import type { StreakResult } from '../streak';
import type { Outcome, SessionRow } from '../types';

const noStreak: StreakResult = { current: 0, best: 0, freezes: 0, earned: [], used: [], breaks: [] };
let nextId = 1;
const s = (outcome: Outcome, focusedS: number): SessionRow => ({
  id: nextId++, startedAt: 0, tzOffsetMin: 0, plannedS: 1500, focusedS, endedAt: 1, outcome, excuseUsed: false, subjectId: 1,
});
const many = (n: number, outcome: Outcome, focusedS: number) => Array.from({ length: n }, () => s(outcome, focusedS));
const earned = (o: { sessions?: SessionRow[]; hitDays?: number; streak?: Partial<StreakResult> }) =>
  earnedAchievements({ sessions: o.sessions ?? [], hitDays: o.hitDays ?? 0, streak: { ...noStreak, ...o.streak } });

// k is earned at `at` and not just below it
function edge(k: AchievementKey, below: Parameters<typeof earned>[0], at: Parameters<typeof earned>[0]) {
  expect(earned(below)).not.toContain(k);
  expect(earned(at)).toContain(k);
}

describe('achievements', () => {
  test('17 keys, the same as the catalog\'s unlock fields and the achievements doc', () => {
    expect(ACHIEVEMENT_KEYS).toHaveLength(17);
    const unlocks = (catalog as { items: { unlock?: string | null }[] }).items.map((i) => i.unlock).filter(Boolean);
    expect([...unlocks].sort()).toEqual([...ACHIEVEMENT_KEYS].sort());
    expect(achievementsDoc.achievements.map((a) => a.key).sort()).toEqual([...ACHIEVEMENT_KEYS].sort());
  });

  test('nothing for nothing', () => {
    expect(earned({})).toEqual([]);
  });

  test('cliocus_first_daily_goal', () => edge('cliocus_first_daily_goal', { hitDays: 0 }, { hitDays: 1 }));
  test('cliocus_streak_7', () => edge('cliocus_streak_7', { streak: { best: 6 } }, { streak: { best: 7 } }));
  test('cliocus_streak_break_8', () => edge('cliocus_streak_break_8',
    { streak: { breaks: [{ day: '2026-12-01', length: 7 }] } },
    { streak: { breaks: [{ day: '2026-12-01', length: 7 }, { day: '2026-12-20', length: 8 }] } }));
  test('cliocus_first_freeze', () => edge('cliocus_first_freeze', { streak: { earned: ['2026-12-07'] } },
    { streak: { used: ['2026-12-08'] } }));

  test('cliocus_hours_1', () => edge('cliocus_hours_1', { sessions: [s('completed', 3599)] }, { sessions: [s('completed', 3600)] }));
  test('cliocus_hours_10', () => edge('cliocus_hours_10', { sessions: many(23, 'completed', 1500) }, { sessions: many(24, 'completed', 1500) }));
  test('cliocus_hours_50', () => edge('cliocus_hours_50', { sessions: [s('completed', 50 * 3600 - 1)] }, { sessions: [s('completed', 50 * 3600)] }));
  test('cliocus_hours_100', () => edge('cliocus_hours_100', { sessions: [s('completed', 100 * 3600 - 1)] }, { sessions: [s('completed', 100 * 3600)] }));
  test('cliocus_hours_500', () => edge('cliocus_hours_500', { sessions: [s('completed', 500 * 3600 - 1)] }, { sessions: [s('completed', 500 * 3600)] }));
  test('hours count failed rounds\' minutes, never a running round', () => {
    expect(earned({ sessions: [s('completed', 1800), s('left', 1800)] })).toContain('cliocus_hours_1');
    expect(earned({ sessions: [s('completed', 1800), s('running', 1800)] })).not.toContain('cliocus_hours_1');
  });

  test('cliocus_sessions_10', () => edge('cliocus_sessions_10', { sessions: many(9, 'completed', 900) }, { sessions: many(10, 'completed', 900) }));
  test('cliocus_sessions_50', () => edge('cliocus_sessions_50', { sessions: many(49, 'completed', 900) }, { sessions: many(50, 'completed', 900) }));
  test('cliocus_sessions_250', () => edge('cliocus_sessions_250', { sessions: many(249, 'completed', 900) }, { sessions: many(250, 'completed', 900) }));
  test('cliocus_sessions_1000', () => edge('cliocus_sessions_1000', { sessions: many(999, 'completed', 900) }, { sessions: many(1000, 'completed', 900) }));
  test('sessions count completed rounds only', () => {
    expect(earned({ sessions: [...many(9, 'completed', 900), s('left', 900)] })).not.toContain('cliocus_sessions_10');
  });

  test('cliocus_abandon_first (a leave after grace)', () => edge('cliocus_abandon_first', { sessions: [s('completed', 900)] }, { sessions: [s('left', 900)] }));
  test('cliocus_abandon_first (give up counts too)', () => edge('cliocus_abandon_first', { sessions: [] }, { sessions: [s('cancelled', 900)] }));
  test('cliocus_abandon_10', () => edge('cliocus_abandon_10',
    { sessions: [...many(5, 'left', 300), ...many(4, 'cancelled', 300)] },
    { sessions: [...many(5, 'left', 300), ...many(5, 'cancelled', 300)] }));
  test('cliocus_abandon_50', () => edge('cliocus_abandon_50', { sessions: many(49, 'left', 300) }, { sessions: many(50, 'left', 300) }));
  test('cliocus_speedrun_fail', () => {
    edge('cliocus_speedrun_fail', { sessions: [s('cancelled', 60)] }, { sessions: [s('cancelled', 59)] });
    expect(earned({ sessions: [s('left', 10)] })).toContain('cliocus_speedrun_fail');
    expect(earned({ sessions: [s('running', 10)] })).not.toContain('cliocus_speedrun_fail');
  });

  test('each key fires once: only keys not on record', () => {
    expect(newAchievements(['cliocus_hours_1', 'cliocus_sessions_10'], new Set(['cliocus_hours_1']))).toEqual(['cliocus_sessions_10']);
    expect(newAchievements(['cliocus_hours_1'], new Set(['cliocus_hours_1']))).toEqual([]);
  });
});
