import { fill } from '../copy';
import type { Bank, FocusBucket, Line, LineCtx, PctBucket, TodayBucket } from './types';

export interface BagIO {
  get(key: string): { remaining: string[]; lastShown: string | null } | null;
  save(key: string, remaining: string[], lastShown: string | null): void;
}

export function bucket(min: number | undefined): FocusBucket | undefined {
  if (min === undefined) return undefined;
  if (min < 5) return 'short';
  if (min <= 20) return 'mid';
  return 'long';
}

// share of the planned time done: < 25 early, < 75 mid, else late
export function pctBucket(p: number | undefined): PctBucket | undefined {
  if (p === undefined) return undefined;
  if (p < 25) return 'early';
  if (p < 75) return 'mid';
  return 'late';
}

// focus rounds completed today before this one: 0 none, 1–2 few, 3+ many
export function todayBucket(n: number | undefined): TodayBucket | undefined {
  if (n === undefined) return undefined;
  if (n <= 0) return 'none';
  if (n <= 2) return 'few';
  return 'many';
}

const slotsIn = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

// FNV-1a, 32 bit: a short, stable name for a set of line ids
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16).padStart(8, '0');
}

function shuffled(ids: string[], rng: () => number) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickLine(all: Line[], bank: Bank, ctx: LineCtx, bag: BagIO, rng = Math.random): string {
  const b = bucket(ctx.focusMin);
  const pb = pctBucket(ctx.pct);
  const tb = todayBucket(ctx.doneToday);
  const candidates = all.filter((l) =>
    l.bank === bank &&
    (l.tier === 0 || l.tier === ctx.tier) &&
    (l.focus === 'any' || l.focus === b) &&
    ((l.pct ?? 'any') === 'any' || l.pct === pb) &&
    ((l.today ?? 'any') === 'any' || l.today === tb) &&
    (l.goal === 'any' || ctx.goals.includes(l.goal)));
  if (candidates.length === 0) return '';

  const byId = new Map(candidates.map((l) => [l.id, l]));
  // One bag per set of candidate lines, not per context: contexts that pick the same lines share a bag, so every
  // line shows once before any repeats (a leave's tier, minutes and goals don't split a roast bucket's bag).
  const ids = [...byId.keys()].sort();
  const key = `${bank}|${ids.length}|${hash(ids.join(','))}`;
  const textOf = (l: Line) => (ctx.language === 'spicy' && l.spicy ? l.spicy : l.text);

  const saved = bag.get(key);
  let remaining = (saved?.remaining ?? []).filter((id) => byId.has(id));
  const lastShown = saved?.lastShown ?? null;

  const refill = () => {
    remaining = shuffled([...byId.keys()], rng);
    if (remaining[0] === lastShown && remaining.length >= 2) [remaining[0], remaining[1]] = [remaining[1], remaining[0]];
  };

  // Refill at most once per call, so lines skipped for missing slots can't loop forever.
  let refilled = false;
  for (;;) {
    if (remaining.length === 0) {
      if (refilled) break;
      refill();
      refilled = true;
    }
    const line = byId.get(remaining.shift()!)!;
    const text = textOf(line);
    if (slotsIn(text).every((s) => s in ctx.slots)) {
      bag.save(key, remaining, line.id);
      return fill(text, ctx.slots);
    }
  }
  bag.save(key, remaining, lastShown);
  return '';
}
