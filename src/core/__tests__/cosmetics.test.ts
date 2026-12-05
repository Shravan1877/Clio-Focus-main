/// <reference types="node" />
// Phase 8: the text handed to the kit's reveal, the wardrobe goals, the art bundle and the catalog swap.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import achievementsDoc from '../../../docs/cosmetics/achievements.cliocus.json';
import catalog from '../../../docs/cosmetics/catalog.cliocus.json';
import { LOTTIE_ART, SVG_ART } from '../../cosmetics/cosmeticArt.generated';
import { ACHIEVEMENT_KEYS, achievementText, wardrobeGoals } from '../achievements';
import type { Outcome, SessionRow } from '../types';

const SWEARS = /\b(shit|fuck\w*|damn)\b/i;
let nextId = 1;
const s = (outcome: Outcome, focusedS: number): SessionRow => ({
  id: nextId++, startedAt: 0, tzOffsetMin: 0, plannedS: 1500, focusedS, endedAt: 1, outcome, excuseUsed: false, subjectId: 1,
});

describe('achievement text for the reveal', () => {
  test('titles match the doc; spicy text is the doc\'s description', () => {
    for (const a of achievementsDoc.achievements) {
      const key = a.key as (typeof ACHIEVEMENT_KEYS)[number];
      expect(achievementText(key, 'clean').title).toBe(a.title);
      expect(achievementText(key, 'spicy')).toEqual({ title: a.title, description: a.description });
    }
  });

  test('clean text never swears, and only differs where the doc swears', () => {
    for (const a of achievementsDoc.achievements) {
      const clean = achievementText(a.key as (typeof ACHIEVEMENT_KEYS)[number], 'clean').description;
      expect(clean).not.toMatch(SWEARS);
      if (!SWEARS.test(a.description)) expect(clean).toBe(a.description);
    }
  });
});

describe('wardrobe goals', () => {
  test('no fail prize gets a goal', () => {
    const g = wardrobeGoals({ sessions: [], streak: 0 });
    for (const k of ['cliocus_streak_break_8', 'cliocus_abandon_first', 'cliocus_abandon_10', 'cliocus_abandon_50',
      'cliocus_speedrun_fail'] as const) expect(g[k]).toBeUndefined();
    expect(Object.keys(g)).toHaveLength(12);
  });

  test('progress from finished rounds and the current streak, capped at the target', () => {
    const sessions = [
      ...Array.from({ length: 12 }, () => s('completed', 1500)),   // 5 h, 12 completed
      s('left', 3600), s('running', 99999),                         // a failed round's hour counts; running doesn't
    ];
    const g = wardrobeGoals({ sessions, streak: 9 });
    expect(g.cliocus_hours_1).toEqual({ text: 'focus for 1 hour', current: 1, target: 1 });
    expect(g.cliocus_hours_10).toEqual({ text: 'focus for 10 hours', current: 6, target: 10 });
    expect(g.cliocus_sessions_50).toEqual({ text: 'finish 50 rounds', current: 12, target: 50 });
    expect(g.cliocus_sessions_10?.current).toBe(10);
    expect(g.cliocus_streak_7).toEqual({ text: 'hit your daily goal 7 days in a row', current: 7, target: 7 });
    expect(g.cliocus_first_daily_goal).toEqual({ text: 'hit your daily goal once' });
  });
});

describe('bundled cosmetics art', () => {
  const root = join(__dirname, '../../..');

  test('every one of the 24 catalog items has its art, byte-for-byte for SVGs', () => {
    expect(catalog.items).toHaveLength(24);
    for (const item of catalog.items) {
      expect(item.back_file).toBeNull();
      if (item.format === 'svg') {
        const bytes = readFileSync(join(root, 'assets/cosmetics/art', item.slot, item.file));
        expect(createHash('sha256').update(bytes).digest('hex')).toBe(item.hash);
        expect(SVG_ART[item.file]).toBe(bytes.toString('utf8'));
      } else {
        expect(LOTTIE_ART[item.file]).toEqual(expect.objectContaining({ w: expect.any(Number), h: expect.any(Number) }));
      }
    }
    expect(Object.keys(SVG_ART).length + Object.keys(LOTTIE_ART).length).toBe(24);
  });

  test('7 base items owned from the start (Sea Bed equipped), 17 prizes', () => {
    const starters = catalog.items.filter((i) => i.bundled && i.unlock === null);
    expect(starters.map((i) => i.app)).toEqual(Array(7).fill('all'));
    expect(catalog.items.filter((i) => i.unlock).every((i) => i.app === 'cliocus')).toBe(true);
    expect(catalog.default_loadout).toEqual({ background: 'background_seabed' });
  });

  test('Metro swaps the kit\'s catalog for the Cliocus one', () => {
    const config = require('../../../metro.config.js');
    const kitFile = join(root, 'node_modules', 'clio-cosmetics', 'src', 'catalog', 'index.ts');
    const fallback = jest.fn(() => ({ type: 'sourceFile', filePath: 'other' }));
    const ctx = { originModulePath: kitFile, resolveRequest: fallback };
    expect(config.resolver.resolveRequest(ctx, '../../assets/catalog.json', 'android'))
      .toEqual({ type: 'sourceFile', filePath: join(root, 'docs', 'cosmetics', 'catalog.cliocus.json') });
    // anything else, or the same name from outside the kit, resolves as usual
    config.resolver.resolveRequest({ ...ctx, originModulePath: join(root, 'src', 'x.ts') }, './assets/catalog.json', 'android');
    expect(fallback).toHaveBeenCalledTimes(1);
  });
});
