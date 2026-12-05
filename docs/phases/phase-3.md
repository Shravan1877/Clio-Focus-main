Read: `docs/spec/06-ui-components.md`, `docs/spec/07-clio.md`, `docs/spec/09-book-stack.md`, `docs/spec/17-screens.md`, `docs/spec/21-update-1-dec-2026.md`

## Phase 3 — Book stack, animation, sheets, dark mode

- [x] 3.1 `src/ui/BookStack.tsx` with stack mode, new-book animation, toppled mode and topple animation (`docs/spec/09-book-stack.md`). Use it on T1, T2, T3, T4 and T5. Play `sound.pop()` on the same trigger as the new-book animation, on T2 only (`docs/spec/21-update-1-dec-2026.md` (21.5)).
- [x] 3.2 T3 rest panel with its 600ms fade-in. T5 line fade-in after the topple.
- [x] 3.3 `src/ui/sheets/SubjectSheet.tsx`, `src/ui/sheets/MenuSheet.tsx` (`Sheet.tsx` was built in Phase 2 for the give-up sheet). Wire the subject chip, menu button and today chip (→ `/stats`).
- [x] 3.4 Stub screens `app/stats.tsx`, `app/goals.tsx`, `app/settings.tsx`: `Screen` + `BackHeader` with the title from `copy`, nothing else. Write `src/ui/BackHeader.tsx`.
- [x] 3.5 Dark mode on all paper screens through `usePalette()`.
- [x] 3.6 Keep-awake during focus (when the setting is on), haptics on start / round done / leave.
- [x] 3.7 Reduce motion: read `AccessibilityInfo.isReduceMotionEnabled()` once on start and on its change event; pass `reduceMotion` to every animated component.
- [x] 3.8 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):**
1. A book slides in every 5 minutes and Clio sits on top.
2. Leaving for 20 s: the books fall over one after another, then Clio pops, then the line fades in.
3. Subject sheet: add "biochem", select it, start a round: the chip shows "biochem".
4. Menu opens stats / goals / settings stubs; "talk to clio" opens the browser.
5. Switch the phone to dark mode: the timer screens go dark, the books turn dark teal, orange stays the same.
