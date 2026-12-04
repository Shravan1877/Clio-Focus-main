import bank from '../../../content/lines.en.json';
import roastFile from '../../../content/leave-roasts.en.json';
import { BagIO, pctBucket, pickLine, todayBucket } from '../lines';
import type { Line, LineCtx } from '../types';

const all = bank.lines as Line[];
const roasts = roastFile.lines as Line[];

// mulberry32
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function memBag() {
  const m = new Map<string, { remaining: string[]; lastShown: string | null }>();
  const io: BagIO = {
    get: (k) => m.get(k) ?? null,
    save: (k, remaining, lastShown) => { m.set(k, { remaining: [...remaining], lastShown }); },
  };
  const last = () => [...m.values()][0]?.lastShown ?? null;
  return { io, last };
}

const ctx = (over: Partial<LineCtx> = {}): LineCtx =>
  ({ goals: [], language: 'clean', slots: { minutes: '12', leaves_today: '3' }, ...over });

const byText = new Map(all.flatMap((l) => [[l.text, l], ...(l.spicy ? [[l.spicy, l] as const] : [])]));
const fillText = (l: Line, slots: Record<string, string>) => l.text.replace(/\{(\w+)\}/g, (_, k) => slots[k]);
const lineFor = (text: string, slots: Record<string, string>) =>
  byText.get(text) ?? all.find((l) => fillText(l, slots) === text);

describe('pickLine', () => {
  test('tier 2 never returns a tier 1 or 3 leave line', () => {
    const { io } = memBag();
    const rng = seeded(1);
    for (const focusMin of [2, 10, 30, undefined]) {
      for (let i = 0; i < 20; i++) {
        const c = ctx({ tier: 2, focusMin, goals: ['biz', 'work'] });
        const text = pickLine(all, 'leave', c, io, rng);
        expect(lineFor(text, c.slots)?.tier).toBe(2);
      }
    }
  });

  test("goals ['exams'] can return exams and any lines, never biz", () => {
    const { io, last } = memBag();
    const rng = seeded(2);
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      pickLine(all, 'complete', ctx({ goals: ['exams'], focusMin: 25 }), io, rng);
      seen.add(last()!);
    }
    expect(seen.has('complete_005')).toBe(true);
    expect(seen.has('complete_001')).toBe(true);
    expect(seen.has('complete_006')).toBe(false);
  });

  test('N candidates → N picks return N different ids', () => {
    const { io, last } = memBag();
    const rng = seeded(3);
    // complete, no goals, long: 001, 002, 003, 004
    const ids = new Set<string>();
    for (let i = 0; i < 4; i++) {
      pickLine(all, 'complete', ctx({ focusMin: 25 }), io, rng);
      ids.add(last()!);
    }
    expect(ids.size).toBe(4);
  });

  test('after a refill, the first pick is not the last shown', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const { io, last } = memBag();
      const rng = seeded(seed);
      for (let i = 0; i < 3; i++) pickLine(all, 'rest', ctx(), io, rng);
      const before = last();
      pickLine(all, 'rest', ctx(), io, rng);
      expect(last()).not.toBe(before);
    }
  });

  test('a line using {days_left} is skipped when that slot is missing', () => {
    const { io, last } = memBag();
    const rng = seeded(4);
    const c = ctx({ slots: { percent: '50', hours_left: '10' } });
    for (let i = 0; i < 10; i++) {
      expect(pickLine(all, 'goal_progress', c, io, rng)).not.toBe('');
      expect(last()).not.toBe('goal_progress_003');
    }
  });

  test('spicy uses spicy text when present, text when null', () => {
    const lines: Line[] = [
      { id: 'a', bank: 'rest', tier: 0, focus: 'any', goal: 'any', text: 'clean a', spicy: 'spicy a' },
      { id: 'b', bank: 'rest', tier: 0, focus: 'any', goal: 'any', text: 'clean b', spicy: null },
    ];
    const { io } = memBag();
    const out = new Set([
      pickLine(lines, 'rest', ctx({ language: 'spicy' }), io, seeded(5)),
      pickLine(lines, 'rest', ctx({ language: 'spicy' }), io, seeded(5)),
    ]);
    expect(out).toEqual(new Set(['spicy a', 'clean b']));
  });

  test('no candidates → empty string', () => {
    expect(pickLine([], 'leave', ctx({ tier: 1 }), memBag().io)).toBe('');
    expect(pickLine(all, 'leave', ctx(), memBag().io)).toBe(''); // no tier: every leave line has tier 1–3
  });

  test('pct and today bucket edges', () => {
    expect([0, 24, 25, 74, 75, 100].map(pctBucket)).toEqual(['early', 'early', 'mid', 'mid', 'late', 'late']);
    expect([0, 1, 2, 3, 9].map(todayBucket)).toEqual(['none', 'few', 'few', 'many', 'many']);
    expect(pctBucket(undefined)).toBeUndefined();
    expect(todayBucket(undefined)).toBeUndefined();
  });

  test('a roast comes back only for its own pct × today group', () => {
    const groups = [
      { pct: 10, doneToday: 0, want: ['early', 'none'] },
      { pct: 50, doneToday: 2, want: ['mid', 'few'] },
      { pct: 90, doneToday: 5, want: ['late', 'many'] },
      { pct: 24, doneToday: 3, want: ['early', 'many'] },
      { pct: 75, doneToday: 1, want: ['late', 'few'] },
    ];
    const byId = new Map(roasts.map((l) => [l.id, l]));
    for (const g of groups) {
      const { io, last } = memBag();
      const rng = seeded(g.pct + g.doneToday);
      for (let i = 0; i < 12; i++) {
        const text = pickLine(roasts, 'leave', ctx({ pct: g.pct, doneToday: g.doneToday, slots: { minutes: '7' } }), io, rng);
        expect(text).not.toBe('');
        const line = byId.get(last()!)!;
        expect([line.pct, line.today]).toEqual(g.want);
      }
    }
  });

  test('lines without pct/today still match any context; undefined ctx matches only "any" lines', () => {
    const lines: Line[] = [
      { id: 'plain', bank: 'rest', tier: 0, focus: 'any', goal: 'any', text: 'plain', spicy: null },
      { id: 'late', bank: 'rest', tier: 0, focus: 'any', goal: 'any', pct: 'late', today: 'any', text: 'late', spicy: null },
    ];
    expect(pickLine(lines, 'rest', ctx({ pct: 10, doneToday: 4 }), memBag().io, seeded(6))).toBe('plain');
    expect(pickLine(lines, 'rest', ctx(), memBag().io, seeded(6))).toBe('plain');
    const seen = new Set<string>();
    const { io } = memBag();
    for (let i = 0; i < 4; i++) seen.add(pickLine(lines, 'rest', ctx({ pct: 90 }), io, seeded(i)));
    expect(seen).toEqual(new Set(['plain', 'late']));
  });

  test('bag keys differ per pct × today group', () => {
    const keys = new Set<string>();
    const io: BagIO = { get: () => null, save: (k) => { keys.add(k); } };
    for (const pct of [10, 50, 90]) for (const doneToday of [0, 1, 3]) {
      pickLine(roasts, 'leave', ctx({ pct, doneToday, slots: { minutes: '7' } }), io, seeded(7));
    }
    expect(keys.size).toBe(9);
  });
});
