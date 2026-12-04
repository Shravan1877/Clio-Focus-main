// Wraps the pure pickLine (CLAUDE.md 16.2): loads the line files once, keeps the bags in memory
// (loaded from the DB at start, written back on every pick), and reads goals and language from the stores.
import rawLines from '../../content/lines.en.json';
import rawRoasts from '../../content/leave-roasts.en.json';
import { BagIO, pickLine } from '../core/lines';
import type { Bank, GoalKind, LineCtx, Line } from '../core/types';
import { Bag, getAllBags, saveBag } from '../db/bags';
import { activeGoals } from '../db/goals';
import { useSettings } from '../store/settings';

// Leave lines come only from the roasts file; the starter leave lines are dropped (16.3).
const ALL: Line[] = [
  ...(rawLines.lines as Line[]).filter((l) => l.bank !== 'leave'),
  ...(rawRoasts.lines as Line[]),
];

let bags = new Map<string, Bag>();
let goals: GoalKind[] = [];

const bagIO: BagIO = {
  get: (key) => bags.get(key) ?? null,
  save: (key, remaining, lastShown) => {
    bags.set(key, { remaining, lastShown });
    saveBag(key, remaining, lastShown).catch(() => {});
  },
};

export async function initLines() {
  bags = await getAllBags();
  await refreshGoals();
}

// call after goals change
export async function refreshGoals() {
  goals = (await activeGoals()).map((g) => g.kind);
}

type Ctx = Omit<LineCtx, 'goals' | 'language' | 'slots'> & { slots?: Record<string, string>; clean?: boolean };

// `clean`: always the clean text (notifications, share images).
export function line(bank: Bank, ctx: Ctx = {}) {
  const { clean, slots = {}, ...rest } = ctx;
  const language = clean ? 'clean' : useSettings.getState().settings.language;
  return pickLine(ALL, bank, { ...rest, goals, language, slots }, bagIO);
}
