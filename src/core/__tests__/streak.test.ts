import { addDay, computeStreak, dayTotals, newHitDays, sessionDay } from '../streak';
import type { SessionRow } from '../types';

// n consecutive days from `from`
const run = (from: string, n: number) => Array.from({ length: n }, (_, i) => addDay(from, i));

const sess = (over: Partial<SessionRow>): SessionRow => ({
  id: 1, startedAt: Date.UTC(2026, 11, 5, 10), tzOffsetMin: 0, plannedS: 1500, focusedS: 1500, endedAt: null,
  outcome: 'completed', excuseUsed: false, subjectId: 1, ...over,
});

describe('streak', () => {
  test('day strings: month and year ends', () => {
    expect(addDay('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDay('2027-03-01', -1)).toBe('2027-02-28');
  });

  test('no hits → nothing', () => {
    expect(computeStreak([], '2026-12-05')).toEqual({ current: 0, best: 0, freezes: 0, earned: [], used: [], breaks: [] });
  });

  test('consecutive days; today not hit yet keeps yesterday\'s streak', () => {
    const r = computeStreak(run('2026-12-01', 4), '2026-12-05');
    expect(r.current).toBe(4);
    expect(r.breaks).toEqual([]);
    expect(computeStreak(run('2026-12-01', 5), '2026-12-05').current).toBe(5);
  });

  test('a missed day with no freeze breaks the streak', () => {
    const r = computeStreak([...run('2026-12-01', 3), '2026-12-05'], '2026-12-05');
    expect(r.current).toBe(1);
    expect(r.breaks).toEqual([{ day: '2026-12-04', length: 3 }]);
  });

  test('7 days earn a freeze; it covers a missed day and the streak carries on', () => {
    const hits = [...run('2026-12-01', 7), ...run('2026-12-09', 2)];      // 8 Dec missed
    const r = computeStreak(hits, '2026-12-10');
    expect(r.earned).toEqual(['2026-12-07']);
    expect(r.used).toEqual(['2026-12-08']);
    expect(r.freezes).toBe(0);
    expect(r.current).toBe(9);
    expect(r.breaks).toEqual([]);
  });

  test('at most 2 freezes held; 2 missed days use both, the 3rd breaks', () => {
    const r = computeStreak([...run('2026-11-01', 21), '2026-11-25'], '2026-11-25');
    expect(r.earned).toEqual(['2026-11-07', '2026-11-14']);              // the 21st day finds 2 held already
    expect(r.used).toEqual(['2026-11-22', '2026-11-23']);
    expect(r.breaks).toEqual([{ day: '2026-11-24', length: 21 }]);
    expect(r.current).toBe(1);
    expect(r.best).toBe(21);
  });

  test('a break after 8+ days is recorded with its length', () => {
    const r = computeStreak(run('2026-12-01', 8), '2026-12-11');          // 7th day earned a freeze, used on the 9th
    expect(r.used).toEqual(['2026-12-09']);
    expect(r.breaks).toEqual([{ day: '2026-12-10', length: 8 }]);
    expect(r.current).toBe(0);
  });

  test('today is never a miss', () => {
    const r = computeStreak(run('2026-12-01', 3), '2026-12-04');
    expect(r.current).toBe(3);
    expect(r.breaks).toEqual([]);
    expect(r.used).toEqual([]);
  });

  test('hit days after today are ignored', () => {
    expect(computeStreak(['2026-12-06'], '2026-12-05').current).toBe(0);
  });

  test('timezone edge: a session belongs to the local day it started on, in its own offset', () => {
    // 18:45 UTC on 4 Dec is 00:15 on 5 Dec in India (+330)
    expect(sessionDay({ startedAt: Date.UTC(2026, 11, 4, 18, 45), tzOffsetMin: 330 })).toBe('2026-12-05');
    // 06:00 UTC on 5 Dec is 22:00 on 4 Dec in California (−480)
    expect(sessionDay({ startedAt: Date.UTC(2026, 11, 5, 6), tzOffsetMin: -480 })).toBe('2026-12-04');
  });

  test('daily totals count every finished round (failed ones too), never a running one', () => {
    const t = dayTotals([
      sess({ focusedS: 1500 }), sess({ outcome: 'left', focusedS: 600 }), sess({ outcome: 'running', focusedS: 900 }),
    ]);
    expect(t.get('2026-12-05')).toBe(2100);
  });

  test('newHitDays: today and yesterday only, at the goal, once', () => {
    const sessions = [
      sess({ startedAt: Date.UTC(2026, 11, 5, 9), focusedS: 1500 }),
      sess({ startedAt: Date.UTC(2026, 11, 5, 10), focusedS: 1500 }),     // today: 50 min
      sess({ startedAt: Date.UTC(2026, 11, 4, 23, 50), focusedS: 3000 }), // yesterday, crossed midnight
      sess({ startedAt: Date.UTC(2026, 11, 1, 9), focusedS: 3000 }),      // too old to record now
    ];
    expect(newHitDays({ sessions, goalMin: 50, recorded: new Set(), today: '2026-12-05' })).toEqual(['2026-12-04', '2026-12-05']);
    expect(newHitDays({ sessions, goalMin: 50, recorded: new Set(['2026-12-05']), today: '2026-12-05' })).toEqual(['2026-12-04']);
    expect(newHitDays({ sessions, goalMin: 75, recorded: new Set(), today: '2026-12-05' })).toEqual([]);
  });
});
