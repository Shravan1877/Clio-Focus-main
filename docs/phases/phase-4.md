Read: `docs/spec/06-ui-components.md`, `docs/spec/07-clio.md`, `docs/spec/13-goals.md`, `docs/spec/16-clio-lines.md`, `docs/spec/17-screens.md`, `docs/spec/21-update-1-dec-2026.md`

## Phase 4 — Onboarding and goals

- [ ] 4.1 `src/ui/TealScreen.tsx`, `SpeechCard.tsx`, `ChoiceCard.tsx`, `Segmented.tsx`, `Stepper.tsx`.
- [ ] 4.2 `app/onboarding/hello.tsx`, `goals.tsx`, `win.tsx`, `notify.tsx`, including edit mode (`docs/spec/17-screens.md`). O1 plays `sound.pop()` once, the first time it appears (`docs/spec/21-update-1-dec-2026.md` (21.5)).
- [ ] 4.3 In `_layout.tsx`: after hydrate, if `onboarded` is false, `router.replace('/onboarding/hello')`.
- [ ] 4.4 Replace the `// PHASE 4` stub with the real goal check (`docs/spec/13-goals.md`). T4's goal card shows real numbers.
- [ ] 4.5 `app/goals.tsx` (G1, including missed and won states) and `app/goal-won.tsx` (G2).
- [ ] 4.6 In dev builds only (`__DEV__`), a long-press on the G1 title calls `addDays(1)` from `src/core/debugTime.ts`.
- [ ] 4.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):**
1. Fresh install (clear app data): the four onboarding screens show on teal; "allow" asks for notification permission.
2. Set an hours goal of 5 hours. After rounds pass 25 %, 50 %, 75 %, the round-done line changes to a progress line.
3. Reach 5 hours: "ok" on the round-done screen opens the "you did it." screen.
4. Set an exam-date goal, then long-press the goals title until the date passes: the missed line and "set the next one" show.
