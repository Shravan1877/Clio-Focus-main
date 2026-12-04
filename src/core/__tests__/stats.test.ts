import { bestHour, bySubject, heatmap, longest, total } from '../stats';

// 2026-10-26 is a Monday
const at = (d: number, h: number, m = 0) => Date.UTC(2026, 9, d, h, m);
const sess = (startedAt: number, focusedS: number, subjectId = 1, tzOffsetMin = 0) =>
  ({ startedAt, focusedS, subjectId, tzOffsetMin });
const ALL = [0, Number.MAX_SAFE_INTEGER] as const;

describe('stats', () => {
  test('Monday 9:30–10:15 → [0][9] 30, [0][10] 15', () => {
    const map = heatmap([sess(at(26, 9, 30), 45 * 60)], ...ALL);
    expect(map[0][9]).toBe(30);
    expect(map[0][10]).toBe(15);
  });

  test('Sunday 23:40 → Monday 00:20 splits across days', () => {
    const map = heatmap([sess(at(25, 23, 40), 40 * 60)], ...ALL);
    expect(map[6][23]).toBe(20);
    expect(map[0][0]).toBe(20);
  });

  test('tz +330: 04:00 UTC lands in hour 9', () => {
    const map = heatmap([sess(at(26, 4, 0), 20 * 60, 1, 330)], ...ALL);
    expect(map[0][9]).toBe(20);
    expect(map[0][4]).toBe(0);
  });

  test('bestHour, longest, total, bySubject on a 4-session fixture', () => {
    const fixture = [
      sess(at(26, 21, 0), 25 * 60, 1),
      sess(at(27, 21, 10), 40 * 60, 2),
      sess(at(28, 9, 0), 30 * 60, 2),
      sess(at(29, 14, 0), 10 * 60, 3),
    ];
    expect(bestHour(heatmap(fixture, ...ALL))).toBe('9 pm');
    expect(longest(fixture)).toBe(2400);
    expect(total(fixture)).toBe(6300);
    expect(bySubject(fixture)).toEqual([
      { subjectId: 2, seconds: 4200 },
      { subjectId: 1, seconds: 1500 },
      { subjectId: 3, seconds: 600 },
    ]);
  });
});
