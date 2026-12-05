# Cliocus spec · part 09 · book stack

## 9. Book stack (`src/ui/BookStack.tsx`, layout in `src/core/books.ts`)

Props `{ books, plannedBooks, seed, mode: 'stack' | 'rest' | 'toppled', clioMood, area }`. `seed` = the round's `roundStartedAt`, so T2 → T4 → T3 draw the same books.

- Stack area height `area`: timer `stackAreaFor(screenHeight)` (240 small / 300 / 340 large), T4 `STACK_AREA_DONE` 268, T5 `STACK_AREA_LEFT` 262.
- Shelf: a 2 `line` View at the bottom of the area, centred, width `SHELF_W.timer` 260 (T1, T2, T4), `SHELF_W.rest` 290 (T3, inside the rest panel), `SHELF_W.left` 330 (T5).
- Books: `stackLayout(seed, n)` gives book i's width (142–176 step 2; neighbours differ by ≥ 8) and x offset (±2…±8 step 2, signs alternate). Book i never depends on later books.
- Height: `bookMetrics(n)`: up to 6 books h26 (3 edge, radius 6); above 6, `h = max(13, floor(156 ÷ n))`, edge 2 when h < 18, radius `min(6, floor(h ÷ 4))`. Existing books compress over 240 ms before the next one lands.
- Book style: `bookFace`, 2 `bookBorder`, edge `bookEdge`. Plain spine, never text. Stacked upward from the shelf with no gap.
- `books` is capped at `plannedBooks` for drawing. T1 shows an empty shelf.
- Clio (`ClioStage`) stands with its feet on the top book (or the shelf).
- **New book + hop** (book 1 on start, then every 5 min; §12.6.2): t 0 Clio `hold`, `hop_crouch`; at `hop_air` start the canvas arcs up to the new top + 14 and down onto it over `hop_air`'s length, and the new book slides in from off-screen left to its slot (260 ms `easeOut`); at `hop_land` start the book squashes (scaleY .88 → 1, scaleX 1.04 → 1, 160 ms, pivot bottom-centre) and the books below dip 1 and recover (120 ms). `sound.pop()` on T2 only, as the slide starts. Never a haptic.
- **Rest** (T3): the stack sits on the rest panel; Clio leans on its right side, feet on the 290 shelf (`pose="lean"`).
- **Topple** (T5, §12.6.3): `toppleLayout(seed, n, 330)`: the top book falls first, max 6 drawn, angles 4–22° with alternating sign, spread left → right in fall order in up to 3 columns, piling in rows; each entry gives centre x, centre height above the shelf and angle. Animation: hold 300; Clio fades and shrinks to .9 (120); each book rotates and moves to its fallen spot, 300 ms `easeIn` + a 60 ms settle (2° back), 40 ms stagger; light haptic per book; then `clio_unimpressed` pops in .9 → 1.05 → 1 (`springPop`) and plays `in` → `loop` (warning haptic). Clio (170) stands centred among the fallen books.
- **Filing** (rest ends, §12.6.4): books slide off-screen right, top first, 40 ms stagger, 420 ms `easeIn`.
- **Restore** ("it was a call", §12.6.5): books stand back up bottom first (the topple reversed), 40 ms stagger, 320 ms `easeOut`; Clio crossfades to focused and hops onto the top book.
- Reduce motion: a new book fades in over 150 ms and Clio moves instantly; topple, restore and filing are a 150 ms crossfade to the end state.
