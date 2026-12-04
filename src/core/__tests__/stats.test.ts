import {
  averageHeatmap, bestHour, bySubject, heatLevels, heatmap, longest, shelfDays, total, weakHour, weekdayCounts, weekStart,
} from '../stats';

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

  test('bySubject: top 3, then one "others" row', () => {
    const five = [1, 2, 3, 4, 5].map((id) => sess(at(26, 9), id * 600, id));
    expect(bySubject(five)).toEqual([
      { subjectId: 5, seconds: 3000 },
      { subjectId: 4, seconds: 2400 },
      { subjectId: 3, seconds: 1800 },
      { subjectId: null, seconds: 1800 },
    ]);
  });

  test('heatLevels: 0 stays 0; non-zero cells split into quarters of the user\'s own values', () => {
    const map = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    [1, 2, 3, 4, 5, 6, 7, 8].forEach((v, i) => { map[0][i] = v; });
    const lv = heatLevels(map);
    expect(lv[0].slice(0, 9)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 0]);
    const one = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    one[2][5] = 0.5;
    expect(heatLevels(one)[2][5]).toBe(4); // a single value is the top step
  });

  test('weakHour: least focus between the first and last study hours', () => {
    const map = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    map[0][9] = 30; map[1][10] = 5; map[2][11] = 20; map[3][13] = 25;
    expect(weakHour(map)).toBe('12 pm'); // 9–13, hour 12 has 0
    const narrow = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    narrow[0][9] = 30; narrow[0][10] = 10;
    expect(weakHour(narrow)).toBe('');
  });

  test('weekStart is local Monday 00:00; weekdayCounts over 2 weeks', () => {
    const wed = new Date(2026, 11, 2, 15).getTime(); // Wed 2 Dec 2026
    expect(new Date(weekStart(wed)).getDate()).toBe(30);
    expect(new Date(weekStart(wed)).getHours()).toBe(0);
    const from = new Date(2026, 10, 30).getTime();
    const to = new Date(2026, 11, 13, 20).getTime();
    expect(weekdayCounts(from, to)).toEqual([2, 2, 2, 2, 2, 2, 2]);
  });

  test('averageHeatmap divides by how many of that weekday the range holds', () => {
    const map = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    map[0][9] = 60;
    const avg = averageHeatmap(map, new Date(2026, 10, 30).getTime(), new Date(2026, 11, 13, 20).getTime());
    expect(avg[0][9]).toBe(30);
  });

  test('shelfDays: one column per day, oldest first, completed rounds only', () => {
    const from = new Date(2026, 11, 1).getTime();
    const to = new Date(2026, 11, 3, 22).getTime();
    const tz = -new Date(from).getTimezoneOffset();
    const s = (d: number, outcome: 'completed' | 'left') =>
      ({ ...sess(new Date(2026, 11, d, 10).getTime(), 1500, 1, tz), outcome });
    const days = shelfDays([s(1, 'completed'), s(1, 'completed'), s(3, 'completed'), s(3, 'left')], from, to);
    expect(days.map((d) => [d.day, d.stacks])).toEqual([['2026-12-01', 2], ['2026-12-02', 0], ['2026-12-03', 1]]);
    expect(days[0].weekday).toBe(1); // tuesday
  });
});
