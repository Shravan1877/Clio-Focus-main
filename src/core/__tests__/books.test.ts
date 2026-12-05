import { BOOK_W } from '../../config';
import { bookMetrics, miniBook, placeBooks, restRow, stackAreaFor, stackLayout, toppleLayout } from '../books';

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

  test('placeBooks: stacked from the shelf with no gap; compressed above 6', () => {
    const five = placeBooks(9, 5);
    expect(five.books.map((b) => b.y)).toEqual([0, 26, 52, 78, 104]);
    expect(five.height).toBe(130);
    const eight = placeBooks(9, 8);
    expect(eight.books[7].y).toBe(7 * 19);
    expect(eight.height).toBe(8 * 19);
    expect(placeBooks(9, 0)).toEqual({ books: [], height: 0 });
  });

  test('restRow: column and Clio side by side, overlapping 10, centred together (mockup T3)', () => {
    const books = [{ w: 164, x: 2 }, { w: 148, x: -6 }, { w: 158, x: 6 }];
    // row = 164 + 120 − 10 = 274 wide: column centre −137 + 82 = −55, Clio centre −137 + 154 + 60 = 77
    expect(restRow(books, 120)).toEqual({ stackX: -55, clioX: 77 });
  });

  test('miniBook matches the mockup: widths 34–44 step 2, offsets −2/0/+2, stable per day', () => {
    // mockup S1: k = (i·7 + j·5) % 6 → w 34 + 2k, x ((k % 3) − 1)·2
    expect(miniBook(0, 0)).toEqual({ w: 34, x: -2 });
    expect(miniBook(0, 1)).toEqual({ w: 44, x: 2 });
    expect(miniBook(1, 0)).toEqual({ w: 36, x: 0 });
    for (let d = -3; d < 40; d++) for (let j = 0; j < 12; j++) {
      const b = miniBook(d, j);
      expect(b.w).toBeGreaterThanOrEqual(34);
      expect(b.w).toBeLessThanOrEqual(44);
      expect([-2, 0, 2]).toContain(b.x);
      expect(miniBook(d, j)).toEqual(b);
    }
  });
});
