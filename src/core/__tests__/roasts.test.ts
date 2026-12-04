// File check for content/leave-roasts.en.json (CLAUDE.md 16.3).
import roastFile from '../../../content/leave-roasts.en.json';
import type { Line } from '../types';

const roasts = roastFile.lines as Line[];
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('leave roasts file', () => {
  test('50 lines with unique ids', () => {
    expect(roasts).toHaveLength(50);
    expect(new Set(roasts.map((l) => l.id)).size).toBe(50);
  });

  test('every line is bank leave, tier 0, focus any, goal any', () => {
    for (const l of roasts) {
      expect([l.bank, l.tier, l.focus, l.goal]).toEqual(['leave', 0, 'any', 'any']);
    }
  });

  test('5+ lines in each of the 9 pct × today groups', () => {
    for (const pct of ['early', 'mid', 'late']) {
      for (const today of ['none', 'few', 'many']) {
        expect(roasts.filter((l) => l.pct === pct && l.today === today).length).toBeGreaterThanOrEqual(5);
      }
    }
  });

  test('lowercase, at most 140 characters (text and spicy)', () => {
    for (const l of roasts) {
      for (const t of [l.text, l.spicy].filter((x): x is string => !!x)) {
        expect(t).toBe(t.toLowerCase());
        expect(t.length).toBeLessThanOrEqual(140);
      }
    }
  });

  test('only the {minutes} slot; none in early lines; text and spicy use the same slots', () => {
    for (const l of roasts) {
      for (const s of slots(l.text)) expect(s).toBe('minutes');
      if (l.pct === 'early') expect(slots(l.text)).toEqual([]);
      if (l.spicy) expect(slots(l.spicy)).toEqual(slots(l.text));
    }
  });

  test('24 lines have a spicy version', () => {
    expect(roasts.filter((l) => l.spicy).length).toBe(24);
  });
});
