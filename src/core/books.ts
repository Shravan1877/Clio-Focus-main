import {
  MINI_BOOK, BOOK_H, BOOK_OFFSET_MAX, BOOK_W, FULL_BOOKS, MAX_FALLEN, MIN_BOOK_H, STACK_AREA, STACK_BUDGET_H,
} from '../config';

// mulberry32: a small seeded random, so a round always draws the same books
export function seeded(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(arr: T[], r: () => number) => arr[Math.floor(r() * arr.length)];

export interface BookSpec { w: number; x: number }

// Book i (0 = bottom). Widths 142–176 step 2, neighbours differ by ≥ 8; offsets ±2…±8 step 2, signs alternate.
// Book i never depends on how many books follow it, so a growing stack keeps its books.
export function stackLayout(seed: number, n: number): BookSpec[] {
  const r = seeded(seed);
  const widths: number[] = [];
  for (let w = BOOK_W.min; w <= BOOK_W.max; w += BOOK_W.step) widths.push(w);
  const mags: number[] = [];
  for (let m = 2; m <= BOOK_OFFSET_MAX; m += 2) mags.push(m);
  let sign = r() < 0.5 ? -1 : 1;
  const out: BookSpec[] = [];
  for (let i = 0; i < n; i++) {
    const prev = out[i - 1]?.w;
    const w = pick(prev === undefined ? widths : widths.filter((v) => Math.abs(v - prev) >= BOOK_W.minDiff), r);
    out.push({ w, x: sign * pick(mags, r) });
    sign = -sign;
  }
  return out;
}

// Up to 6 books at full height; above that they compress (§12.6.1).
export function bookMetrics(n: number) {
  const h = n <= FULL_BOOKS ? BOOK_H : Math.max(MIN_BOOK_H, Math.floor(STACK_BUDGET_H / n));
  return { h, edge: h < 18 ? 2 : 3, radius: Math.min(6, Math.floor(h / 4)) };
}

export interface FallenBook {
  index: number;  // which stacked book (0 = bottom)
  w: number;
  cx: number;     // centre x, from the shelf centre
  cy: number;     // centre height above the shelf line
  angle: number;  // degrees
}

// Fallen layout for T5 (§12.6.3): top book falls first; at most 6 drawn; angles 4–22° with alternating sign;
// spread left → right across the shelf in fall order, in up to 3 columns, piling up in rows.
export function toppleLayout(seed: number, n: number, shelfW: number): FallenBook[] {
  const m = Math.min(n, MAX_FALLEN);
  const stack = stackLayout(seed, n);
  const r = seeded(seed ^ 0x5f3759df);
  const cols = Math.min(m, 3);
  const span = shelfW / 2 - 75;
  let sign = r() < 0.5 ? -1 : 1;
  const out: FallenBook[] = [];
  for (let j = 0; j < m; j++) {
    const index = n - 1 - j;
    const { w } = stack[index];
    const angle = sign * (4 + Math.floor(r() * 19));
    sign = -sign;
    const col = j % cols;
    const row = Math.floor(j / cols);
    const base = cols === 1 ? -span / 2 : -span + (col * 2 * span) / (cols - 1);
    const rad = (Math.abs(angle) * Math.PI) / 180;
    const cy = (BOOK_H / 2) * Math.cos(rad) + (w / 2) * Math.sin(rad) + row * BOOK_H;
    out.push({ index, w, cx: Math.round(base + (r() * 12 - 6)), cy: Math.round(cy), angle });
  }
  return out;
}

// Stack area height by screen height (§7.1): small phones 240, large 340.
export const stackAreaFor = (screenH: number) =>
  screenH < 700 ? STACK_AREA.small : screenH >= 900 ? STACK_AREA.large : STACK_AREA.normal;

export interface PlacedBook extends BookSpec {
  y: number;       // bottom edge, height above the shelf line
  h: number;
  edge: number;
  radius: number;
}

// Books stacked upward from the shelf with no gap (§10.22), plus the stack's height.
export function placeBooks(seed: number, n: number): { books: PlacedBook[]; height: number } {
  const m = bookMetrics(n);
  const books = stackLayout(seed, n).map((b, i) => ({ ...b, y: i * m.h, h: m.h, edge: m.edge, radius: m.radius }));
  return { books, height: n * m.h };
}

// T3 (mockup): the stack column and Clio sit side by side, Clio overlapping the column by 10, and the pair is
// centred over the shelf. Returns the column's centre x and Clio's centre x, from the shelf centre.
export const LEAN_OVERLAP = 10;
export function restRow(books: BookSpec[], clioW: number) {
  const colW = books.reduce((a, b) => Math.max(a, b.w), 0);
  return { stackX: -(clioW - LEAN_OVERLAP) / 2, clioX: (colW - LEAN_OVERLAP) / 2 };
}

// S1 mini book j (0 = top) in the shelf column for `day` (any stable integer, e.g. days since 1970), as the
// mockup draws them: k = (day·7 + j·5) mod 6 → width 34 + 2k, offset ((k mod 3) − 1)·2.
export function miniBook(day: number, j: number): BookSpec {
  const k = (((day * 7 + j * 5) % MINI_BOOK.kinds) + MINI_BOOK.kinds) % MINI_BOOK.kinds;
  return { w: MINI_BOOK.minW + k * MINI_BOOK.step, x: ((k % 3) - 1) * MINI_BOOK.offset };
}
