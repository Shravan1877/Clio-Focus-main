import { BOOK_W } from '../../config';
import { bookMetrics, stackAreaFor, stackLayout, toppleLayout } from '../books';

describe('books', () => {
  test('stackLayout: widths 142–176 step 2, neighbours ≥ 8 apart, offsets ±2…±8 with alternating signs', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const books = stackLayout(seed * 1000, 12);
      books.forEach((b, i) => {
        expect(b.w).toBeGreaterThanOrEqual(BOOK_W.min);
        expect(b.w).toBeLessThanOrEqual(BOOK_W.max);
        expect(b.w % 2).toBe(0);
        expect(Math.abs(b.x)).toBeGreaterThanOrEqual(2);
        expect(Math.abs(b.x)).toBeLessThanOrEqual(8);
        if (i > 0) {
          expect(Math.abs(b.w - books[i - 1].w)).toBeGreaterThanOrEqual(8);
          expect(Math.sign(b.x)).toBe(-Math.sign(books[i - 1].x));
        }
      });
    }
  });

  test('same seed → same books, and a growing stack keeps its books (T2 → T4 → T3 match)', () => {
    expect(stackLayout(42, 5)).toEqual(stackLayout(42, 5));
    expect(stackLayout(42, 8).slice(0, 5)).toEqual(stackLayout(42, 5));
  });

  test('bookMetrics: 26 up to 6 books, then compress; thin books get a 2 edge', () => {
    expect(bookMetrics(1)).toEqual({ h: 26, edge: 3, radius: 6 });
    expect(bookMetrics(6)).toEqual({ h: 26, edge: 3, radius: 6 });
    expect(bookMetrics(7)).toEqual({ h: 22, edge: 3, radius: 5 });
    expect(bookMetrics(10)).toEqual({ h: 15, edge: 2, radius: 3 });
    expect(bookMetrics(12)).toEqual({ h: 13, edge: 2, radius: 3 });
  });

  test('toppleLayout: at most 6, top book first, angles 4–22° alternating, inside the shelf', () => {
    const fallen = toppleLayout(7, 9, 330);
    expect(fallen).toHaveLength(6);
    expect(fallen[0].index).toBe(8);
    fallen.forEach((f, j) => {
      expect(Math.abs(f.angle)).toBeGreaterThanOrEqual(4);
      expect(Math.abs(f.angle)).toBeLessThanOrEqual(22);
      if (j > 0) expect(Math.sign(f.angle)).toBe(-Math.sign(fallen[j - 1].angle));
      expect(Math.abs(f.cx)).toBeLessThanOrEqual(165);
    });
    expect(toppleLayout(7, 3, 330).map((f) => f.cx)).toEqual(toppleLayout(7, 3, 330).map((f) => f.cx));
    expect(toppleLayout(7, 3, 330)[0].cx).toBeLessThan(toppleLayout(7, 3, 330)[2].cx); // left → right
  });

  test('stackAreaFor: 240 small, 300 normal, 340 large', () => {
    expect(stackAreaFor(667)).toBe(240);
    expect(stackAreaFor(844)).toBe(300);
    expect(stackAreaFor(932)).toBe(340);
  });
});
