Read: `docs/spec/08-data.md`, `docs/spec/21-update-1-dec-2026.md`, `docs/Cliocus-Gamification.md`, `docs/cosmetics/achievements.cliocus.json`

## Phase 7 — Daily goal, streaks and achievements

Rules: `docs/spec/21-update-1-dec-2026.md` (21.4) and `docs/Cliocus-Gamification.md`. The achievement **keys** must match the `unlock` fields in `docs/cosmetics/catalog.cliocus.json` exactly (titles, triggers and descriptions: `docs/cosmetics/achievements.cliocus.json`) (`cliocus_first_daily_goal`, `cliocus_streak_7`, `cliocus_streak_break_8`, `cliocus_first_freeze`, `cliocus_hours_1/10/50/100/500`, `cliocus_sessions_10/50/250/1000`, `cliocus_abandon_first/10/50`, `cliocus_speedrun_fail`).

- [x] 7.1 Data: daily goal setting (default 50 min), streak-day records, freeze earn/use records, achievement records. Events, not totals. Migration 2.
- [x] 7.2 `src/core/streak.ts` (pure): days hit, current streak, freezes held, freeze auto-use, streak breaks. Local midnight. Unit tests including a freeze covering a missed day, a break after 8+ days, and a timezone edge.
- [x] 7.3 `src/core/achievements.ts` (pure): given the sessions and streak records, return every achievement key now earned. Each key fires once ever. Unit tests for every one of the 17.
- [x] 7.4 Hook it in: after each round ends, fails or is given up, and on app open, check achievements and pass new keys to a single `onAchievement(key)` function. Until phase 8 it only logs (mark `// PHASE 8`).
- [x] 7.5 Daily goal on G1 and P1 (`docs/spec/21-update-1-dec-2026.md` (21.4)). Quiet streak count on T1 and in S1, in the style of the existing chips and rows. No streak in notifications, no loss warnings.
- [x] 7.6 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** the streak count's look and placement on T1 and S1; daily goal setting on G1 and P1. Use the dev time-travel (long-press on G1's title) to check a 7-day streak, a freeze and a break.
