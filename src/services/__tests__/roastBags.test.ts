// T5's roast lines through the real line service (Sravan, 6 Dec 2026): a shuffled bag per pct × today bucket.
// Every line in a bucket shows once before any repeats, whatever else differs between leaves (the leaves-today
// tier, the minutes focused, the goals), and the bag survives a restart (saved in the bags table).
import roastFile from '../../../content/leave-roasts.en.json';
import type { GoalKind, Line } from '../../core/types';

const roasts = roastFile.lines as Line[];
const mockTable = new Map<string, { remaining: string[]; lastShown: string | null }>();
const mockState = { goals: [] as GoalKind[], language: 'clean' as 'clean' | 'spicy' };

jest.mock('../../db/bags', () => ({
  getAllBags: async () => new Map([...mockTable].map(([k, v]) => [k, { remaining: [...v.remaining], lastShown: v.lastShown }])),
  saveBag: async (k: string, remaining: string[], lastShown: string | null) => {
    mockTable.set(k, { remaining: [...remaining], lastShown });
  },
}));
jest.mock('../../db/goals', () => ({ activeGoals: async () => mockState.goals.map((kind) => ({ kind })) }));
jest.mock('../../store/settings', () => ({
  useSettings: { getState: () => ({ settings: { language: mockState.language } }) },
}));

type LineFn = typeof import('../lineService').line;
// a restart: a fresh copy of the line service that loads its bags from the table
async function boot(): Promise<LineFn> {
  let mod!: typeof import('../lineService');
  jest.isolateModules(() => { mod = require('../lineService'); });
  await mod.initLines();
  return mod.line;
}

const PLANNED_MIN = 25;
const BUCKETS = [
  { pct: 'early', today: 'none', at: 10, done: 0 }, { pct: 'early', today: 'few', at: 10, done: 1 },
  { pct: 'early', today: 'many', at: 10, done: 3 }, { pct: 'mid', today: 'none', at: 50, done: 0 },
  { pct: 'mid', today: 'few', at: 50, done: 2 }, { pct: 'mid', today: 'many', at: 50, done: 5 },
  { pct: 'late', today: 'none', at: 90, done: 0 }, { pct: 'late', today: 'few', at: 90, done: 1 },
  { pct: 'late', today: 'many', at: 90, done: 4 },
] as const;

// The context the timer store builds for a leave (src/store/timer.ts handleReturn), with the other inputs varied
function leaveCtx(b: (typeof BUCKETS)[number], i: number) {
  const pct = b.at + (i % 7) - 3;                      // stays inside the bucket
  const focusMin = (PLANNED_MIN * pct) / 100;
  const minutes = String(Math.round(focusMin));
  return {
    tier: ((i % 3) + 1) as 1 | 2 | 3, focusMin, pct, doneToday: b.done,
    slots: { minutes, leaves_today: String(i + 1) }, minutes,
  };
}

const idOf = (text: string, minutes: string) => roasts.find((l) =>
  [l.text, l.spicy].some((t) => t && t.replace('{minutes}', minutes) === text));

beforeEach(() => { mockTable.clear(); mockState.goals = []; mockState.language = 'clean'; });

test('each of the 9 pct × today buckets: every line once before any repeat, three rounds of the bag, restarts in between', async () => {
  for (const b of BUCKETS) {
    const ids = roasts.filter((l) => l.pct === b.pct && l.today === b.today).map((l) => l.id);
    let line = await boot();
    let draw = 0;
    for (let cycle = 0; cycle < 3; cycle++) {
      const seen: string[] = [];
      for (let k = 0; k < ids.length; k++, draw++) {
        if (draw % 2 === 1) line = await boot();               // the app restarts between leaves
        mockState.goals = draw % 4 === 0 ? [] : draw % 4 === 1 ? ['exams'] : ['biz', 'work'];
        const c = leaveCtx(b, draw);
        const text = line('leave', c);
        const l = idOf(text, c.minutes);
        expect(l).toBeDefined();
        expect([l!.pct, l!.today]).toEqual([b.pct, b.today]);
        expect(seen).not.toContain(l!.id);                     // no repeat inside one round of the bag
        seen.push(l!.id);
      }
      expect(seen.sort()).toEqual([...ids].sort());
    }
  }
});

test('all 50 ids are reachable across the buckets', async () => {
  const line = await boot();
  const seen = new Set<string>();
  for (const b of BUCKETS) {
    for (let i = 0; i < 6; i++) {
      const c = leaveCtx(b, i);
      seen.add(idOf(line('leave', c), c.minutes)!.id);
    }
  }
  expect(seen.size).toBe(50);
  expect([...seen].sort()).toEqual(roasts.map((l) => l.id).sort());
});

test('clean shows only clean text; spicy shows the spicy variant when a line has one; {minutes} is filled', async () => {
  const line = await boot();
  for (const language of ['clean', 'spicy'] as const) {
    mockState.language = language;
    for (const b of BUCKETS) {
      for (let i = 0; i < 6; i++) {
        const c = leaveCtx(b, i);
        const text = line('leave', c);
        const l = idOf(text, c.minutes)!;
        expect(text).not.toMatch(/\{\w+\}/);
        const want = language === 'spicy' && l.spicy ? l.spicy : l.text;
        expect(text).toBe(want.replace('{minutes}', c.minutes));
        if (language === 'clean' && l.spicy) expect(text).not.toBe(l.spicy.replace('{minutes}', c.minutes));
      }
    }
  }
});
