# PHASES.md — Cliocus build plan

**How to run:** open Claude Code **inside this repo folder** and send:

> Read CLAUDE.md (section 21 first) and PHASES.md. Continue PHASES.md hands-free.

Claude works through every unticked phase in order without waiting for Sravan, and only stops for the cases below.

---

## Hands-free rules

1. **Don't wait between phases.** When a phase's tasks are done and `npx tsc --noEmit` and `npx jest` pass: tick the tasks, add a log line, add the phase's checks to the **Review list**, commit, and start the next phase.
2. **Decide ordinary things yourself** (small layout gaps the mockup doesn't cover, naming, copy for states the design doesn't list, default values). Follow `DESIGN.md` v2.1 and the mockup's style, pick the simplest option, and add it to the **Decisions log**. Sravan can overrule later.
3. **Missing input that isn't blocking:** use a marked placeholder (`TODO(sravan): ...`), add it to **Waiting on Sravan**, keep going.
4. **Checks that need a phone or Sravan's eyes never block.** Do every check you can (types, tests, builds, logic), then add the rest to the **Review list**.
5. **Don't break earlier phases.** All tests must pass before moving on.
6. **Commit at the end of each phase** (`phase 3: book stack`).

### Stop and ask only for these
- **Truly blocked:** something required is missing and no placeholder can stand in (for example, the cosmetics kit can't be installed at all, or a native build fails and can't be fixed).
- **Can't be undone or affects real users:** changing the Android package name, publishing to Google Play, deleting user data, changing a cosmetic ID or achievement key, spending money.
- **The docs contradict each other in a way that changes how the app behaves**, and choosing wrong would mean rebuilding.
- **Security or privacy:** anything that would send user data off the phone.

When you stop, or when the last phase is done, send Sravan one short report in plain words: what's done, the Review list, Waiting on Sravan, and the main decisions.

---

## Decisions (Sravan fills these before Phase 0)

| Item | Value |
|---|---|
| Android package name (permanent once uploaded) | `cliocus.cliona.app` (decided) |
| `CLIONA_URL` | `https://cliona.app` (placeholder) |
| App name | `cliocus` (decided). Play listing title: `Cliocus: Focus Timer` |

The package name is decided. Use it exactly as written in the table above.

Files Sravan puts in the repo before Phase 0: `CLAUDE.md`, `PHASES.md`, `DESIGN.md`, and `assets/clio/clio_neutral.png`, `clio_flustered.png`, `clio_excited.png`.

---

## Status

- [x] Phase 0 — Setup and the one native build
- [x] Phase 1 — Pure logic and tests
- [x] Phase 2A — Catch up with design v2.1 and the new assets
- [x] Phase 2 — Data, stores, notifications, timer flow
- [x] Phase 3 — Book stack, animation, sheets, dark mode
- [ ] Phase 4 — Onboarding and goals
- [ ] Phase 5 — Stats
- [ ] Phase 6 — Settings and backup
- [ ] Phase 7 — Daily goal, streaks and achievements
- [ ] Phase 8 — Cosmetics kit: wardrobe and unlock reveal
- [ ] Phase 9 — Release prep

---

## Phase 0 — Setup and the one native build

All native code and native packages go in now, so Sravan only needs one dev build for the whole project. Every later phase is JavaScript only.

- [x] 0.1 Read the Decisions table. Use the package name and app name exactly as written there.
- [x] 0.2 Scaffold into the repo without touching the .md files or `assets/clio`:
  ```
  npx create-expo-app@latest _scaffold --yes
  cp -rn _scaffold/. .
  rm -rf _scaffold app components hooks constants scripts app-example
  ```
  Remove the `reset-project` script from `package.json`.
- [x] 0.3 Install packages (exactly these):
  ```
  npx expo install expo-dev-client expo-build-properties expo-sqlite expo-notifications expo-keep-awake expo-haptics expo-file-system expo-sharing expo-document-picker expo-constants expo-font expo-splash-screen lottie-react-native react-native-svg @react-native-community/datetimepicker @expo-google-fonts/nunito
  npm install zustand lucide-react-native
  npx expo install jest-expo jest @types/jest -- --save-dev
  ```
- [x] 0.4 Create the native module: `npx create-expo-module@latest --local screen-state`. If it waits for answers, rerun as `yes '' | npx create-expo-module@latest --local screen-state`. If that still hangs, stop and ask Sravan to run the first command in his own terminal and press Enter at every prompt.
- [x] 0.5 Replace the module's Kotlin file with the code in CLAUDE.md 12.1. Write `modules/screen-state/index.ts`:
  ```ts
  import { Platform } from 'react-native';
  import { requireNativeModule } from 'expo-modules-core';
  const native = Platform.OS === 'android' ? requireNativeModule('ScreenState') : null;
  export const isInteractive = (): boolean => (native ? native.isInteractive() : true);
  export const lastScreenOffAt = (): number | null => (native ? native.lastScreenOffAt() : null);
  ```
  Delete the module's generated view, web and example files. Keep its `expo-module.config.json`, `android/` and `ios/` folders.
- [x] 0.6 Write `metro.config.js`:
  ```js
  const { getDefaultConfig } = require('expo/metro-config');
  const config = getDefaultConfig(__dirname);
  config.resolver.assetExts.push('lottie');
  module.exports = config;
  ```
- [x] 0.7 Write `app.json` changes, `eas.json` and `package.json` scripts + jest preset per CLAUDE.md 19. Put the package name from the Decisions table into `android.package`.
- [x] 0.8 Create every folder in CLAUDE.md 3. Write `src/config.ts` (CLAUDE.md 4), `src/theme.ts` (5, including `usePalette`), `src/copy.ts` (18).
- [x] 0.9 Write `src/ui/T.tsx`, `src/ui/Screen.tsx`, `src/ui/Button.tsx`, `src/clio/registry.ts`, `src/clio/ClioAnim.tsx` (CLAUDE.md 6 and 7).
- [x] 0.10 Write a temporary `app/_layout.tsx`: load the five Nunito fonts with `useFonts`, keep the splash screen until loaded, render `<Stack screenOptions={{ headerShown: false }} />`. Write a temporary `app/index.tsx`: `Screen` with `ClioAnim neutral` width 170, one line of each type variant using `copy.hello.title`, and a primary `Button` with `copy.timer.start` that does nothing.
- [x] 0.11 Check the target SDK: `npx expo prebuild -p android --no-install --clean`, then `grep -rn "targetSdkVersion" android/ | head`. It must show 36 or higher. Then `rm -rf android ios` (they are generated, not committed). Make sure `.gitignore` lists `/android` and `/ios`.
- [x] 0.12 `npx tsc --noEmit` and `npm test` pass.

**Gate — Sravan does this (once for the whole project):**
1. `npm i -g eas-cli @expo/ngrok` → `eas login` → `eas init`.
2. `eas build -p android --profile development`. Install the APK from the link on your phone.
3. `npm start`, open the app on the phone, connect to the dev server.
4. Check: Nunito fonts show (rounded letters, not the system font), Clio shows uncropped, the button looks chunky with its darker bottom edge and drops 4px when pressed.

Rebuild the dev APK only if a later phase changes `app.json` plugins or native code. None of them should.

---

## Phase 1 — Pure logic and tests

No screens. Everything here lives in `src/core/` and has no React Native imports.

- [x] 1.1 `src/core/types.ts`: `Phase`, `TimerState`, `Pending`, `EngineSettings`, `GoalKind`, `Bank`, `Line`, `LineCtx`, `SessionRow`, `GoalRow`, `Settings`.
- [x] 1.2 `src/core/engine.ts`: exactly the code in CLAUDE.md 10.
- [x] 1.3 `src/core/leave.ts`: `isLock` from CLAUDE.md 12.2.
- [x] 1.4 `src/core/format.ts`: functions in CLAUDE.md 18 (bottom).
- [x] 1.5 `src/core/lines.ts`: `bucket(min)`, `pickLine(...)` per CLAUDE.md 16.2. Bag IO is an interface `{ get(key): {remaining: string[]; lastShown: string|null} | null; save(key, remaining, lastShown): void }` so tests use an in-memory map. (The DB version is async; `lineService` loads the bag first and saves after, so the core function stays sync.)
- [x] 1.6 `src/core/stats.ts`: `heatmap`, `bestHour`, `longest`, `total`, `bySubject` per CLAUDE.md 17 (S1).
- [x] 1.7 `src/core/goals.ts`: `checkGoal`, `progressHours`, `daysLeft`, `isMissed` per CLAUDE.md 13.
- [x] 1.8 `content/lines.en.json`: copy the starter bank at the end of this file exactly.
- [x] 1.9 Tests. Write exactly these cases:

  `engine.test.ts`
  - running focus started at 0: `elapsedAt(t, 61_500)` = 61.
  - paused with `elapsedBeforeS` 120: `elapsedAt` = 120 at any time; `isPaused` true; `phaseEndAt` null.
  - `remainingAt` is 0, never negative, after the end.
  - 25-min focus started at 0, `advance(now = 1_500_000)` → one `focusCompleted` (focusedS 1500, endedAt 1_500_000), phase `rest`, `phaseStartedAt` 1_500_000, `roundsDone` 1.
  - same state, `now` = 31 min → `focusCompleted` + `restEnded`, phase `idle`.
  - `roundsDone` 3, `roundsBeforeLong` 4 → after focus, phase `long_rest`, `roundsDone` 0, planned 15 min.
  - `leftAt` set → `advance` returns no events and the same state.
  - `booksAt` at 13 min elapsed = 2; at 25 min = 5.

  `lines.test.ts` (in-memory bag, seeded rng)
  - filter: tier 2 picks never return a tier 1 or 3 `leave` line.
  - goal filter: goals `['exams']` can return the `exams` line and `any` lines, never `biz`.
  - no repeat: for a candidate set of size N, N picks return N different ids.
  - after a refill, the first pick is not the last shown (set of size ≥ 2).
  - a line using `{days_left}` is skipped when that slot is missing.
  - `language: 'spicy'` uses `spicy` text when present, `text` when null.
  - no candidates → `''`.

  `stats.test.ts`
  - one session 9:30–10:15 local (tz 0) on a Monday → `[0][9]` = 30, `[0][10]` = 15.
  - session 23:40 Sunday to 00:20 Monday → `[6][23]` = 20, `[0][0]` = 20.
  - tz offset +330: a session at 04:00 UTC lands in hour 9.
  - `bestHour`, `longest`, `total`, `bySubject` on a 4-session fixture.

  `goals.test.ts`
  - 20% → 30% gives milestone 25; 30% → 55% gives 50; 55% → 60% with last 50 gives null.
  - reaching the target gives `justWon` true and no milestone.
  - exam date in the past, not won → `isMissed` true.
  - `daysLeft` from 2026-11-01 to 2026-12-12 = 41.

  `format.test.ts`
  - `mmss(1500)` "25:00", `mmss(678)` "11:18"; `dur(0)` "0m", `dur(2400)` "40m", `dur(3900)` "1h 05m"; `hour12(0)` "12 am", `hour12(21)` "9 pm"; `ordinal` for 1, 2, 3, 4, 11, 12, 13, 21, 22.
- [x] 1.10 `npx tsc --noEmit` and `npm test` pass.

**Gate:** all tests green. Nothing to check on the phone.

---

## Phase 2A — Catch up with design v2.1 and the new assets

Phases 0 and 1 were built from `DESIGN.md` v1. This phase brings the plan and the code up to v2.1 before any screens are built. The new files are already in the repo: `DESIGN.md` (v2.1), `design/` (mockup, `support.js`, `DESIGN-v1.md`), `assets/lottie/` (six `.lottie` files), `assets/clio/` (three PNGs), `docs/Cliocus-Gamification.md`.

- [x] 2A.1 Git: if the repo has no `.git`, run `git init`, commit everything as `baseline before phase 2`, and add the GitHub remote if one is configured or Sravan gives the URL (add to Waiting on Sravan if not; don't block).
- [x] 2A.2 Delete the old `Focus timer for Cliona-handoff/` folder (its mockup is identical to `design/`). Update any path that pointed to it.
- [x] 2A.3 Read `DESIGN.md` v2.1 fully. Compare it with CLAUDE.md sections 1–20. For each difference in looks, motion, Clio, copy, session rules, components or screens, update CLAUDE.md to match v2.1 (v2.1 wins). Notable v2 changes: session rules §1.1 (grace period, give up, long rest, 2 h session end), semantic light/dark tokens §5, ClioStage hover tiers §12.3, six-mood Lottie standard §13, new states and screens §11. Keep CLAUDE.md's exact-code style. Add one line per changed section to the Decisions log.
- [x] 2A.4 Update `src/config.ts`, `src/theme.ts`, `src/copy.ts` and `src/core/` to match the updated CLAUDE.md. Update or add tests for any changed rule (e.g. grace period, books at 0/5/10/15/20).
- [x] 2A.4a Leave roasts (CLAUDE.md 16.3): add `pct?` and `today?` to `Line` and `pct?`, `doneToday?` to `LineCtx` in `src/core/types.ts`; add `pctBucket` and `todayBucket` and the new filter and bag key to `src/core/lines.ts`; write the tests listed in 16.3 (extend `lines.test.ts`, add `roasts.test.ts` for the file check; if JSON imports fail in jest or `tsc`, enable `resolveJsonModule` in `tsconfig.json` and log it). `content/leave-roasts.en.json` is already in the repo: don't rewrite the lines, only fix a failing check and log it.
- [x] 2A.5 Clio: replace `src/clio/registry.ts` and `ClioAnim.tsx` with the v2.1 approach (CLAUDE.md 21.2): all six moods as Lottie with PNG fallback, played only inside a `ClioStage` with the hover. Check each `.lottie` file's markers against `DESIGN.md` §13.3 and log what you find.
- [x] 2A.6 Check the Lottie files open and play in the dev build. Make sure `metro.config.js` accepts `.lottie`.
- [x] 2A.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** play each Clio mood in the app and check it looks right and hovers.

---

## Phase 2 — Data, stores, notifications, timer flow

- [x] 2.1 `src/db/db.ts` (`getDb()` opens `focus.db` once), `src/db/migrations.ts` (migration 1 from CLAUDE.md 8, `migrate()`).
- [x] 2.2 All repo files in `src/db/` except `backup.ts` (CLAUDE.md 8).
- [x] 2.3 `src/core/debugTime.ts`: `now()` = `Date.now() + offsetMs` (offset is always 0 outside `__DEV__`), `addDays(n)`. The stores and services read the time only through `now()`. Then `src/store/settings.ts`, `src/store/timer.ts` with every action in CLAUDE.md 11. The goal check inside `onFocusCompleted` is a stub that returns `{ milestoneLine: null, justWon: false }` until Phase 4; mark it `// PHASE 4`.
- [x] 2.4 `src/services/lineService.ts`, `src/services/notifications.ts` (setup + `syncNotifications`), `src/services/appState.ts` (CLAUDE.md 12.3), `src/services/haptics.ts` (`light()`, `success()`, `warning()`, all no-ops when `settings.haptics` is false). `lineService` also loads `content/leave-roasts.en.json` and drops the starter `leave` lines (CLAUDE.md 16.3). `handleReturn` passes `pct` and `doneToday` to `pickLine` (CLAUDE.md 11); `countCompletedToday(now)` is in `src/db/sessions.ts` (task 2.2).
- [x] 2.5 Final `app/_layout.tsx`: fonts → `migrate()` → `settings.load()` → `timer.hydrate(Date.now())` → notification setup → start AppState listener → render Stack. Pending-screen routing per CLAUDE.md 11. (Onboarding redirect comes in Phase 4.)
- [x] 2.6 UI components: `QuietLink`, `IconButton`, `RoundIconButton`, `Card`, `InfoChip`, `SpeechChip`, `SubjectChip`, `ProgressBar`, `TimerDigits`, `TopBar`.
- [x] 2.7 `app/index.tsx` with T1, T2 (running and paused) and T3 per CLAUDE.md 17. In this phase the stack area shows only the shelf line and `ClioAnim` sitting on it (BookStack comes in Phase 3). The subject chip and menu button do nothing yet.
- [x] 2.8 `app/done.tsx` (T4) and `app/left.tsx` (T5) per CLAUDE.md 17, with the stack area again shelf + Clio only. Excuse flow works.
- [x] 2.9 Sounds (CLAUDE.md 21.5): `npx expo install expo-audio`. Write `src/services/sound.ts` (`pop()`, `ching()`; preloaded once; mixes with other audio; no-op when `settings.sounds` is false). Play `ching()` on Start and when a focus round completes live in the 1-second tick (never from `hydrate` or `handleReturn`). Add `sounds` (bool, default true) to `src/db/settings.ts` and `src/copy.ts`. The two files are already in the repo: `assets/sounds/pop.wav` and `assets/sounds/ching.wav` (24-bit stereo WAV; see CLAUDE.md 21.5). If either fails to load or sounds distorted on the phone, convert it to 16-bit 44.1 kHz WAV, keep the name, and log it. If a file is ever missing, make the service skip silently and log it. Note in the log that a new dev build is needed.
- [x] 2.10 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop) — Sravan checks on the phone:**
1. Start 25 min, lock the phone for 10 min, unlock: the time is right to within 1 s and there is no roast.
2. Force-close the app mid-focus, reopen: the timer carries on correctly.
3. Lock the phone and let the focus end: the "rest" notification arrives. Note how late it is (seconds or minutes) and tell Claude.
4. Switch to another app for 3 s and come back: nothing happens.
5. Switch to another app for 20 s: a "get back here" notification shows after about 5 s; coming back shows the "you left" screen with a line.
6. "it was a call, i swear" puts the timer back where it was; a second leave in the same session has no excuse link.
7. Leave the app during rest or while paused: no roast.
8. Finish a round in the app: the round-done screen shows with a line; "next round" shows the rest timer.
9. (Needs a new dev build with expo-audio.) Start a round with the app open: `ching`. Let a round finish with the app open: `ching`, then the done screen. Lock the phone and let a round finish: no sound on unlock. Play music in another app: it keeps playing.
10. Leave a round in its first minute on a day with no finished rounds, then leave a round near its end after three finished rounds: the two roasts match what happened (early/none vs late/many). Turn on spicy language and leave again: the line has the swearing version.

---

## Phase 3 — Book stack, animation, sheets, dark mode

- [x] 3.1 `src/ui/BookStack.tsx` with stack mode, new-book animation, toppled mode and topple animation (CLAUDE.md 9). Use it on T1, T2, T3, T4 and T5. Play `sound.pop()` on the same trigger as the new-book animation, on T2 only (CLAUDE.md 21.5).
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

---

## Phase 4 — Onboarding and goals

- [ ] 4.1 `src/ui/TealScreen.tsx`, `SpeechCard.tsx`, `ChoiceCard.tsx`, `Segmented.tsx`, `Stepper.tsx`.
- [ ] 4.2 `app/onboarding/hello.tsx`, `goals.tsx`, `win.tsx`, `notify.tsx`, including edit mode (CLAUDE.md 17). O1 plays `sound.pop()` once, the first time it appears (CLAUDE.md 21.5).
- [ ] 4.3 In `_layout.tsx`: after hydrate, if `onboarded` is false, `router.replace('/onboarding/hello')`.
- [ ] 4.4 Replace the `// PHASE 4` stub with the real goal check (CLAUDE.md 13). T4's goal card shows real numbers.
- [ ] 4.5 `app/goals.tsx` (G1, including missed and won states) and `app/goal-won.tsx` (G2).
- [ ] 4.6 In dev builds only (`__DEV__`), a long-press on the G1 title calls `addDays(1)` from `src/core/debugTime.ts`.
- [ ] 4.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):**
1. Fresh install (clear app data): the four onboarding screens show on teal; "allow" asks for notification permission.
2. Set an hours goal of 5 hours. After rounds pass 25 %, 50 %, 75 %, the round-done line changes to a progress line.
3. Reach 5 hours: "ok" on the round-done screen opens the "you did it." screen.
4. Set an exam-date goal, then long-press the goals title until the date passes: the missed line and "set the next one" show.

---

## Phase 5 — Stats

- [ ] 5.1 `src/ui/Heatmap.tsx`, `SubjectBars.tsx`, `MiniStack.tsx`, `ShelfRow.tsx`.
- [ ] 5.2 Replace the stats stub with S1 (CLAUDE.md 17), including the empty state and the Clio peek.
- [ ] 5.3 Heatmap columns fade in left to right on open (20ms stagger, 400ms total; none with reduce motion).
- [ ] 5.4 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):** after a few days of use, the heatmap matches when you actually studied, subjects add up, and the shelf shows one small stack per finished round.

---

## Phase 6 — Settings and backup

- [ ] 6.1 `src/ui/Toggle.tsx`. Replace the settings stub with P1 (CLAUDE.md 17). Add the `sounds` Toggle to the screen group, after haptics.
- [ ] 6.2 `src/db/backup.ts` (CLAUDE.md 14) with the confirm sheet.
- [ ] 6.3 Notifications-off row in P1's screen group (CLAUDE.md 15 and 17, DESIGN §18) → `Linking.openSettings()`.
- [ ] 6.4 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):**
1. Changing focus length to 30 min changes the next round, not the current one.
2. Spicy language uses spicy lines where they exist.
3. Export, clear app data, finish onboarding, import: all sessions, goals and subjects are back.
4. Turn notifications off in Android settings: the note shows on the timer screen.

---

## Phase 7 — Daily goal, streaks and achievements

Rules: CLAUDE.md 21.4 and `docs/Cliocus-Gamification.md`. The achievement **keys** must match the `unlock` fields in `docs/cosmetics/catalog.cliocus.json` exactly (titles, triggers and descriptions: `docs/cosmetics/achievements.cliocus.json`) (`cliocus_first_daily_goal`, `cliocus_streak_7`, `cliocus_streak_break_8`, `cliocus_first_freeze`, `cliocus_hours_1/10/50/100/500`, `cliocus_sessions_10/50/250/1000`, `cliocus_abandon_first/10/50`, `cliocus_speedrun_fail`).

- [ ] 7.1 Data: daily goal setting (default 50 min), streak-day records, freeze earn/use records, achievement records. Events, not totals. Migration 2.
- [ ] 7.2 `src/core/streak.ts` (pure): days hit, current streak, freezes held, freeze auto-use, streak breaks. Local midnight. Unit tests including a freeze covering a missed day, a break after 8+ days, and a timezone edge.
- [ ] 7.3 `src/core/achievements.ts` (pure): given the sessions and streak records, return every achievement key now earned. Each key fires once ever. Unit tests for every one of the 17.
- [ ] 7.4 Hook it in: after each round ends, fails or is given up, and on app open, check achievements and pass new keys to a single `onAchievement(key)` function. Until phase 8 it only logs (mark `// PHASE 8`).
- [ ] 7.5 Daily goal on G1 and P1 (CLAUDE.md 21.4). Quiet streak count on T1 and in S1, in the style of the existing chips and rows. No streak in notifications, no loss warnings.
- [ ] 7.6 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** the streak count's look and placement on T1 and S1; daily goal setting on G1 and P1. Use the dev time-travel (long-press on G1's title) to check a 7-day streak, a freeze and a break.

---

## Phase 8 — Cosmetics kit: wardrobe and unlock reveal

Rules: CLAUDE.md 21.3, and the kit's own `CLAUDE.md` section 9.

- [ ] 8.1 Install `clio-cosmetics` (GitHub tag if available, otherwise local path). Install the kit's required native dependencies with `npx expo install`. Note in the log that a new dev build is needed, and add "make a new dev build" to the Review list. **Art delivery:** the 24 art files are in `assets/cosmetics/art/` already. The kit's public API has no way to hand it art, and its own `bundle-all` build (kit Phase 8) isn't built yet. Do this: (1) check the kit repo for a working app-filtered bundle step; if there is one, use it with `assets/cosmetics/art` and `docs/cosmetics/catalog.cliocus.json`; (2) if not, make the one-line kit change: export `addArt` from the kit's `src/index.ts`, log it, and in Cliocus add a plain-Node script `scripts/build-cosmetics-art.mjs` (no new packages; port the kit's `scripts/lib/unzip.ts` and `art.ts` for `.lottie` files) that writes `src/cosmetics/cosmeticArt.generated.ts` (SVG text by file name, Lottie JSON by file name) and call `addArt(...)` right after `initCosmetics`. Never download or fetch art.
- [ ] 8.2 `initCosmetics({ app: 'cliocus' })` and `<CosmeticsProvider>` in `_layout.tsx`. **Fully offline (decision 1 Dec 2026):** no `storageBaseUrl`, no Supabase, no network, no sign-in. Only the 24 items in `docs/cosmetics/catalog.cliocus.json` (7 base + 17 prizes) are bundled and shown; chat items are not included. The 7 base items start owned, the 17 prizes unlock by achievements.
- [ ] 8.3 Replace the `// PHASE 8` stub: `onAchievement(key)` calls `reportAchievement(key, { title, description })` with the title and description from `docs/cosmetics/achievements.cliocus.json` (same text as `docs/Cliocus-Gamification.md`), stored in `src/copy.ts`.
- [ ] 8.4 `wardrobe` row in the menu sheet opens the kit's `<Wardrobe />`. Locked items show the goal and progress, using numbers from 7.2 and 7.3.
- [ ] 8.5 Make sure reveals never interrupt a running focus round: queue them and let them play on T4, T5, or the next time the app opens.
- [ ] 8.6 Starter items and the Sea Bed background are owned on a fresh install.
- [ ] 8.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** on a fresh install, open the wardrobe (7 starter items, Sea Bed equipped). Hit the daily goal for the first time and watch the participation trophy reveal play after the round. Check the wardrobe and reveal fit Cliocus's look in light and dark mode.

---

## Phase 9 — Release prep

The agent writes files; Sravan does the Play Console steps.

- [ ] 9.1 `store/privacy.md`: a short privacy policy in plain words: no data collected, no account, nothing about the user leaves the phone except backups to the user's own Google Drive (Android Auto Backup) and files the user exports.
- [ ] 9.2 `store/listing.md`: title `Cliocus: Focus Timer` (30 characters max), short description (≤ 80 chars), full description (≤ 4000 chars) in Clio's voice, all lowercase. Mention: free, no ads, no account, the book stack, the roasts, stats.
- [ ] 9.3 `store/data-safety.md`: answers for Play's Data safety form — no data collected, no data shared. The app is fully offline and makes no network calls; say so plainly.
- [ ] 9.4 `store/content-rating.md`: notes for the rating form (no violence, no gambling; mild language only when the user turns on "spicy").
- [ ] 9.5 `store/release-checklist.md`: production build (`eas build -p android --profile production`), Play Console app creation, target audience 13+, closed test with at least 12 testers opted in for 14 days in a row (recruit about 20), then apply for production.
- [ ] 9.6 Replace the starter line bank with Sravan's final bank if it's in the repo as `content/lines.final.json` (rename it to `lines.en.json`). Run `npm test`.

**Review list (add, don't stop):** Sravan reviews the `store/` files and the final lines. **Stop here:** publishing to Google Play is Sravan's step.

---

## Starter line bank (`content/lines.en.json`)

Copy exactly. Sravan will replace it with the full bank later.

```json
{ "version": 1, "lines": [
  { "id": "leave_1_001", "bank": "leave", "tier": 1, "focus": "short", "goal": "any", "text": "{minutes} minutes. that's not a study session, that's a commercial break.", "spicy": null },
  { "id": "leave_1_002", "bank": "leave", "tier": 1, "focus": "any", "goal": "any", "text": "you left. the books noticed.", "spicy": null },
  { "id": "leave_1_003", "bank": "leave", "tier": 1, "focus": "mid", "goal": "any", "text": "{minutes} minutes in and you wandered off. bold.", "spicy": null },
  { "id": "leave_1_004", "bank": "leave", "tier": 1, "focus": "any", "goal": "any", "text": "i turned around for one second.", "spicy": null },
  { "id": "leave_1_005", "bank": "leave", "tier": 1, "focus": "long", "goal": "any", "text": "{minutes} minutes, then you bailed right before the good part.", "spicy": null },
  { "id": "leave_1_006", "bank": "leave", "tier": 1, "focus": "any", "goal": "exams", "text": "the exam won't let you leave halfway. just saying.", "spicy": null },
  { "id": "leave_1_007", "bank": "leave", "tier": 1, "focus": "short", "goal": "any", "text": "that wasn't focus. that was a warm-up for scrolling.", "spicy": null },
  { "id": "leave_2_001", "bank": "leave", "tier": 2, "focus": "any", "goal": "any", "text": "again? the books are starting to form opinions.", "spicy": null },
  { "id": "leave_2_002", "bank": "leave", "tier": 2, "focus": "any", "goal": "any", "text": "{leaves_today} times today. i'm keeping count. quietly. mostly.", "spicy": null },
  { "id": "leave_2_003", "bank": "leave", "tier": 2, "focus": "short", "goal": "any", "text": "{minutes} minutes. you're speedrunning distraction.", "spicy": null },
  { "id": "leave_2_004", "bank": "leave", "tier": 2, "focus": "any", "goal": "biz", "text": "investors love a founder who leaves after {minutes} minutes. said no one.", "spicy": null },
  { "id": "leave_2_005", "bank": "leave", "tier": 2, "focus": "mid", "goal": "any", "text": "the stack fell. i'm not saying it's your fault. it's your fault.", "spicy": "the stack fell. i'm not saying it's your fault. it's your damn fault." },
  { "id": "leave_2_006", "bank": "leave", "tier": 2, "focus": "any", "goal": "work", "text": "{minutes} minutes of work and a break nobody approved.", "spicy": null },
  { "id": "leave_3_001", "bank": "leave", "tier": 3, "focus": "any", "goal": "any", "text": "{leaves_today} times today. at this point the phone is studying you.", "spicy": null },
  { "id": "leave_3_002", "bank": "leave", "tier": 3, "focus": "any", "goal": "any", "text": "i've rebuilt this stack {leaves_today} times. i'm not tired. ok i'm a bit tired.", "spicy": null },
  { "id": "leave_3_003", "bank": "leave", "tier": 3, "focus": "any", "goal": "any", "text": "the phone will still be there in 25 minutes. i checked.", "spicy": null },
  { "id": "leave_3_004", "bank": "leave", "tier": 3, "focus": "any", "goal": "studies", "text": "{leaves_today} exits. the notes are getting lonely.", "spicy": null },
  { "id": "leave_3_005", "bank": "leave", "tier": 3, "focus": "any", "goal": "any", "text": "new record. not the good kind.", "spicy": "new record. not the good kind. hell of a day." },
  { "id": "excuse_001", "bank": "excuse", "tier": 0, "focus": "any", "goal": "any", "text": "fine. i believe you. mostly.", "spicy": null },
  { "id": "excuse_002", "bank": "excuse", "tier": 0, "focus": "any", "goal": "any", "text": "ok. one pass. the books are back up.", "spicy": null },
  { "id": "excuse_003", "bank": "excuse", "tier": 0, "focus": "any", "goal": "any", "text": "noted. sympathy is limited, but you got some.", "spicy": null },
  { "id": "nudge_001", "bank": "nudge", "tier": 0, "focus": "any", "goal": "any", "text": "get back here. the stack is wobbling.", "spicy": null },
  { "id": "nudge_002", "bank": "nudge", "tier": 0, "focus": "any", "goal": "any", "text": "the books are leaning. come back.", "spicy": null },
  { "id": "nudge_003", "bank": "nudge", "tier": 0, "focus": "any", "goal": "any", "text": "i can see you not studying.", "spicy": null },
  { "id": "complete_001", "bank": "complete", "tier": 0, "focus": "any", "goal": "any", "text": "clean. i'm almost impressed.", "spicy": null },
  { "id": "complete_002", "bank": "complete", "tier": 0, "focus": "any", "goal": "any", "text": "no wandering off. who are you.", "spicy": null },
  { "id": "complete_003", "bank": "complete", "tier": 0, "focus": "long", "goal": "any", "text": "that's a real session. noted.", "spicy": null },
  { "id": "complete_004", "bank": "complete", "tier": 0, "focus": "any", "goal": "any", "text": "the stack approves. i approve less loudly.", "spicy": null },
  { "id": "complete_005", "bank": "complete", "tier": 0, "focus": "any", "goal": "exams", "text": "one more block between you and that exam.", "spicy": null },
  { "id": "complete_006", "bank": "complete", "tier": 0, "focus": "any", "goal": "biz", "text": "the business got {minutes} real minutes. it noticed.", "spicy": null },
  { "id": "rest_001", "bank": "rest", "tier": 0, "focus": "any", "goal": "any", "text": "rest. you earned it, apparently.", "spicy": null },
  { "id": "rest_002", "bank": "rest", "tier": 0, "focus": "any", "goal": "any", "text": "go look at something far away. not your phone.", "spicy": null },
  { "id": "rest_003", "bank": "rest", "tier": 0, "focus": "any", "goal": "any", "text": "break time. i'll guard the books.", "spicy": null },
  { "id": "goal_progress_001", "bank": "goal_progress", "tier": 0, "focus": "any", "goal": "any", "text": "{percent}% there. keep stacking.", "spicy": null },
  { "id": "goal_progress_002", "bank": "goal_progress", "tier": 0, "focus": "any", "goal": "any", "text": "{hours_left} hours left. that's nothing. ok it's something.", "spicy": null },
  { "id": "goal_progress_003", "bank": "goal_progress", "tier": 0, "focus": "any", "goal": "any", "text": "{hours_left} hours in {days_left} days. very doable. i checked.", "spicy": null },
  { "id": "goal_win_001", "bank": "goal_win", "tier": 0, "focus": "any", "goal": "any", "text": "{goal_target} hours. i stacked every one of them.", "spicy": null },
  { "id": "goal_win_002", "bank": "goal_win", "tier": 0, "focus": "any", "goal": "any", "text": "you did the thing. i'm telling everyone. i know no one.", "spicy": null },
  { "id": "goal_missed_001", "bank": "goal_missed", "tier": 0, "focus": "any", "goal": "any", "text": "the date passed. we got {hours_done} of {goal_target} hours. that still counts.", "spicy": null },
  { "id": "goal_missed_002", "bank": "goal_missed", "tier": 0, "focus": "any", "goal": "any", "text": "didn't make it. {hours_done} hours is still {hours_done} more than zero.", "spicy": null },
  { "id": "idle_open_001", "bank": "idle_open", "tier": 0, "focus": "any", "goal": "any", "text": "oh. you're back.", "spicy": null },
  { "id": "idle_open_002", "bank": "idle_open", "tier": 0, "focus": "any", "goal": "any", "text": "the books missed you. i didn't. ok a little.", "spicy": null },
  { "id": "first_session_001", "bank": "first_session", "tier": 0, "focus": "any", "goal": "any", "text": "first one. no pressure. some pressure.", "spicy": null },
  { "id": "first_session_002", "bank": "first_session", "tier": 0, "focus": "any", "goal": "any", "text": "let's see what you've got. quietly.", "spicy": null },
  { "id": "notif_rest_001", "bank": "notif_rest", "tier": 0, "focus": "any", "goal": "any", "text": "rest. you earned it, apparently.", "spicy": null },
  { "id": "notif_rest_002", "bank": "notif_rest", "tier": 0, "focus": "any", "goal": "any", "text": "round done. go blink at something.", "spicy": null },
  { "id": "notif_back_001", "bank": "notif_back", "tier": 0, "focus": "any", "goal": "any", "text": "break's over. the books are waiting.", "spicy": null },
  { "id": "notif_back_002", "bank": "notif_back", "tier": 0, "focus": "any", "goal": "any", "text": "back to it. i saved your seat.", "spicy": null },
  { "id": "stats_peek_001", "bank": "stats_peek", "tier": 0, "focus": "any", "goal": "any", "text": "your best hour is {best_hour}. suspicious.", "spicy": null },
  { "id": "stats_peek_002", "bank": "stats_peek", "tier": 0, "focus": "any", "goal": "any", "text": "you focus best around {best_hour}. put the hard stuff there.", "spicy": null }
] }
```

---

## Waiting on Sravan

| Phase | What's needed | Placeholder used |
|---|---|---|
| 2A | GitHub remote URL for this repo | Local git only (`baseline before phase 2` + phase commits); nothing pushed |
| 2A | Lottie markers per DESIGN §13.3. Delivered files: **neutral** has no markers (needs `loop`, `loop_alt`); **focused** needs `loop_alt`, `hop_crouch`, `hop_air`, `hop_land`; **excited** needs `lean_in`, `lean_loop`, `lean_out`; **flustered** and **unimpressed** need `loop_alt`; **peek** has no markers (needs `in`, `loop`). Files say `intro` / `idle` instead of `in` / `loop`. Canvas is 350×328, not 640×600 (same 16:15 ratio, so fine). | `intro` → `in`, `idle` → `loop`; no loop marker → whole file loops; no hop markers → code-only hop arc (300 ms); no lean markers → T3 plays `loop` while code moves Clio. `segments.test.ts` lists what's missing and will fail (on purpose) when new files arrive, so the list gets updated. |

## Review list

| Phase | What to check |
|---|---|
| 2A | (Needs a dev build.) The 2A Clio check screen was replaced by the timer in Phase 2; check the moods there instead: neutral (T1), focused (T2), excited (T3, T4), unimpressed (T5). Each mood plays (the canvas is never empty), crossfades in 120 ms, hovers gently (3 dp, 4 s) and has a soft contact shadow under its feet. Moods with an `in` (excited, flustered, unimpressed, focused) play it first. |
| 2A | T1 with Android's "remove animations" on: Clio is still, no hover, first frame of the loop. |
| 2A/2 | No text is clipped at the top or bottom (Android + Nunito), especially the 84 timer digits (line height 84, as in the mockup) and the button labels. If anything clips, tell Claude; it gets logged, not silently changed (CLAUDE.md rule 10). |
| 2A | Lock and unlock the phone on T1: the hover and the Lottie pause and pick up where they were. |
| 2 | (Needs a new dev build: expo-audio was added.) Phase 2 checks 1–10 above (lock vs leave, force-close, rest notification lateness, grace, the "left" notification when grace runs out, excuse once per session, no roast during rest or pause, round done → next round → rest, sounds and music mixing, roasts by percent and rounds today). |
| 2 | T1, T2 (running and paused), T3, T4, T5 and the give-up sheet look like the mockup on paper: top bar, chip sizes, shelf widths, timer block spacing, bottom paddings (T3 skip rest 52 from the bottom). |
| 2 | Give-up sheet: slides up, drag down or tap the dim area to close; "give up" shows T5 with "you gave up..." and no "left at" chip and no excuse link. |
| 2 | First open ever: T1 shows a `first_session` line in a speech chip at the top of the stack area. |
| 3 | Phase 3 checks 1–5 above (a book every 5 min with Clio on top, the topple then pop then line, subject sheet with "biochem", menu → stub pages and the browser, dark mode). |
| 3 | Start a round: no pop for book 1 (start already chings); book 2 onward pops as it slides in. Lock the phone past a 5-minute mark and unlock: the book is just there, no slide, no pop. Open stats during focus past a 5-minute mark: no pop. |
| 3 | The hop: Clio goes up ~14 and lands on the new book; the new book squashes and the books below dip. Over 6 books (45/50/60 min) the books compress smoothly. |
| 3 | T3: the rest panel fades in behind the stack (also when coming back from the round-done screen), Clio sits to the right of the stack, tilted −8° like the mockup (the excited file has no lean art yet). Skip rest: books slide off to the right, the panel fades, Clio moves to the shelf centre. |
| 3 | T5 "it was a call": the books stand back up, Clio hops back on top, then the timer carries on from where it stopped. "go again" starts a new round. |
| 3 | Subject sheet: type a new subject (the keyboard must not cover the field), long-press a subject → rename / delete; "general" offers only rename. Deleting the current subject switches to "general". |
| 3 | Android "remove animations": new books fade in, the topple is instant, sheets fade instead of sliding. |
| 3 | Keep screen awake: needs the P1 toggle (Phase 6); until then check the code path once P1 exists. |

## Decisions log

| Phase | Decision | Why |
|---|---|---|
| 2A (pre-set) | Timer screens show the mood Lottie Clio without cosmetics; cosmetics show on the kit's Clio in the wardrobe and reveal | Sravan, 1 Dec 2026 |
| 2 (pre-set) | Two sounds: `pop` (onboarding once, each new book) and `ching` (start, round done), with a `sounds` setting; DESIGN.md section 14 updated | Sravan, 5 Dec 2026 |
| 2A (pre-set) | Leave lines come only from `content/leave-roasts.en.json` (50 lines, by percent of the round done and rounds finished today); the starter leave lines are dropped and `tier` no longer picks them | Sravan, 5 Dec 2026 |
| 8 (pre-set) | Cliocus has its own catalog: 24 items (7 free base + 17 achievement prizes), fully offline, no chat items | Sravan, 1 Dec 2026 |
| 7 (pre-set) | Daily goal default 50 min; freeze: 1 per 7-day streak, max 2, auto-used; Rest in Pieces at 8+ days, once | Gamification doc's proposed rules, Sravan can change |
| 2A | CLAUDE.md §1: added the session rules table from DESIGN §1.1 (book 1 on start, grace options 5/8/15/30, give up, "it was a call" once per **session**, session ends on "done for now" or 2 h after the last round) | DESIGN v2.1 wins |
| 2A | CLAUDE.md §3: repo layout adds `core/books.ts`, the Clio stage files, `assets/lottie/json/`, and the new components (CheckBadge, IconTile, Field, SelectRow, GiveUpSheet) | Needed by the v2.1 spec |
| 2A | CLAUDE.md §4: config drops `NUDGE_AFTER_MS` and `STACK_AREA_H`; adds `SESSION_GAP_MS`, the P1 option lists, subject limits, and stack/shelf/book sizes from DESIGN §7.1, §10.22, §12.6 | DESIGN v2.1 |
| 2A | CLAUDE.md §5: theme uses DESIGN §5.1 semantic tokens (`bookFace/Border/Edge`, `tint/Border/Edge`, `heat0–4`, `scrim`, `contactShadow`, `onAccent`) in place of `orange100–300`, `teal100–300`, `tealInk`, `dim`; night `lineStrong`, `inkSoft`, `linkUnderline` take the v2.1 values; type scale renamed to DESIGN §6 tokens (plus `value`, `rowValue`); adds `motion`, `hover`, `clioSize`; `space` is the 4-pt scale, used as `space[12]` | DESIGN v2.1 |
| 2A | CLAUDE.md §5: `timer` 84/92, `button` 19/22, `micro` 11/14 instead of DESIGN's 1.0 line height | Android clips Nunito when lineHeight equals the font size; on the Review list |
| 2A | CLAUDE.md §6: components rewritten to DESIGN §10: Button is primary only (no `secondary`), disabled = line face; ChoiceCard default/selected states; two SubjectChip looks; Segmented, Field, Stepper, SelectRow, Sheet motion; icon buttons 20 | DESIGN v2.1 |
| 2A | CLAUDE.md §7: Clio rewritten around `ClioStage` (hover tiers, shadows, glow, motion lines, crossfade, holds) per DESIGN §3, §12.3, §13; PNG only under 48 dp (`ClioStill`) | DESIGN v2.1 + CLAUDE 21.2 |
| 2A | The app plays the Lottie **JSON** copies (`assets/lottie/json/`, extracted byte-for-byte from the `.lottie` files, checked by a test) instead of the `.lottie` files | Code must read marker timings from the file (DESIGN §12.6.2), and these are dotLottie v2 files with an extra state-machine `.json` inside, which lottie-android 6.7.1's zip loader may pick up as the animation. JSON avoids both. The `.lottie` files stay the masters. |
| 2A | CLAUDE.md §8: settings add `sounds`; grace options; repos add `setSessionSubject`, `renameSubject`, `archiveSubject` | DESIGN §10.12, §11.2 T6 |
| 2A | CLAUDE.md §9: BookStack per DESIGN §10.22 / §12.6: 26-high books, seeded widths 142–176 and offsets, compress above 6, shelves 260/290/330, hop, topple, filing, restore | DESIGN v2.1 |
| 2A | CLAUDE.md §10: engine adds `plannedBooks`, `booksFor`, `failRound`, `endSession`, `sessionExpired` (and a `sessionEnded` event); `booksAt` counts book 1 at start; TimerState gains `roundStartedAt`, `lastRoundEndAt`, `excusePassUsed` | DESIGN §1.1 |
| 2A | CLAUDE.md §11: give up goes to T5's gave-up variant (outcome `cancelled`, no leave row, no excuse); new `doneForNow()`; excuse pass is per session; subject can change mid-round; Pending carries `books` and `seed` | DESIGN §1.1, §11.1, §18 |
| 2A | CLAUDE.md §13: biz icon `TrendingUp` (DESIGN "trend") instead of `Rocket` | DESIGN §9 |
| 2A | CLAUDE.md §14: export file is `cliocus-export-YYYY-MM-DD.json` | DESIGN §11.2 P1 |
| 2A | CLAUDE.md §15: the "left" notification fires when grace runs out (not after 5 s); notification lines always clean; notifications-off moves from a T1 note to a P1 row (PHASES 6.3 updated) | DESIGN §15, §18 |
| 2A | CLAUDE.md §16.1: lines in `lines.en.json` ≤ 70 chars; leave roasts keep the 140 limit from the 5 Dec decision; spicy never in notifications | DESIGN §2.1 vs 16.3 (newer decision wins for roasts) |
| 2A | CLAUDE.md §17: screens rewritten to DESIGN §11/§18: T4 primary "next round" (no "skip the rest" link); O2 3rd pick refuses with a shake and "1 or 2. i said 1 or 2." for 2 s; O3 exam default today + 30; O4 Clio 240, T5 170, G2 260; T5 chip has no ordinal on the 1st leave; give-up sheet; S1 week = this week, month = this calendar month, averaged heatmap for month/all, quartile ramp, top 3 subjects + others, one shelf column per day, weak-hour peek; G1 reply uses the still PNG; P1 value rows; haptics table | DESIGN v2.1 |
| 2A | CLAUDE.md §18: copy updated (new keys for give-up, refusal, today-at-zero, paused label, long-rest line, gave-up line, S1 totals/peek/empty, P1 seconds and notifications row; `done.ok` → `done.next`; `done.skipRest` and `timer.notifOff/notifOn` removed); `dur()` says "52 min" under an hour; new `mins()` for "1 minute" / "11 minutes" | DESIGN §2.1, §2.2 |
| 2A | CLAUDE.md §20: don'ts extended from DESIGN §19 | DESIGN v2.1 |
| 2A | Rest options 3/5/10/15, long rest 10/15/20/30, long rest after 2/3/4/5/6 rounds | DESIGN lists defaults but not the options |
| 2A | T3 keeps a picked `rest` bank line; long rest uses DESIGN's long-rest line (`timer.longRestLine`) | DESIGN gives one line per moment; the bank keeps variety |
| 2A | S1 peek uses DESIGN's final line "your {time} self needs a word." (weak hour) from `copy.ts`; the starter `stats_peek` bank (best hour) is unused until the final line bank | DESIGN §11.2 S1 |
| 2A | T5 gave-up variant hides the "left at" chip | The chip describes a leave; give up isn't one |
| 2A | P1 keeps the vibration toggle although DESIGN says haptics follow the system setting | PHASES 6.1 and CLAUDE 21.5 still list it; harmless |
| 2A | The hover's period switches at once on a tier change (phase stays continuous, so Clio never jumps); DESIGN eases it over 600 ms. No 30 fps cap during focus and no Low Power Mode handling | `Animated` can't ease a loop's period; LottieView has no fps cap; no battery API without a new package |
| 2A | Topple layout: up to 3 columns left → right, piling in rows; DESIGN's "overlaps ≤ 30%" can't hold for 6 books on a 330 shelf | Geometry |
| 2 | **UI follows `design/` strictly** (Sravan, 5 Dec 2026; CLAUDE.md rule 10). The type scale now copies the mockup: `timer` 84/84, `button`, `micro`, `label`, `link` etc. with no line height where the mockup sets none (font's own, CSS "normal"); new `chip` 14/800 token. Replaces 2A's taller "anti-clipping" line heights | Sravan's instruction |
| 2 | Where the mockup and CLAUDE.md differed, the mockup won and CLAUDE.md was corrected: T4 goal bar is teal (not orange); T4 goal label is ink; T3 speech chip face `bg`, rest-panel shelf `bookBorder`; T3 skip-rest bottom padding 52; subject chip and T5 chip text 14; menu icon has a short third line; pause icon is two lines | Mockup |
| 2 | The chip-row SpeechChip (first-session / idle / excuse line) floats at the top of the stack area instead of taking its own row | The mockup has no chip row; floating keeps every mockup position unchanged |
| 2 | `QuietLink` takes only its text's height; the 44 hit area comes from `hitSlop` | Keeps the mockup's spacing exact |
| 2 | Play icon (paused T2) isn't in the mockup: a rounded triangle in the pause icon's stroke style | Not designed |
| 2 | `Sheet` built now (Phase 3.3 listed it) because the give-up sheet needs it; GiveUpSheet layout: title (4 down) + body (gap 6), then button and quiet link (8 down, gap 16), as T6's sheet | No phase listed GiveUpSheet; T6 gives the sheet chrome |
| 2 | Settings live only in the settings store; the timer store reads them (CLAUDE.md 11 had a copy in both) | One source of truth |
| 2 | `useExcuse` → `excuse`, `clearPending(now, next?)`, `replaceGoals(…, now)`, `addSubject(name, now)` | The React Compiler treats `use…` names as hooks; times come from `now()` |
| 2 | Bags are loaded into memory at start (`getAllBags`) and written back on every pick | `pickLine`'s bag IO is synchronous |
| 2 | Notification lines are picked once per moment (per round / per leave) and reused when syncNotifications reschedules | Otherwise every pause/resume would use up a bag line |
| 2 | Success haptic plays when T4 mounts (not inside the store); warning haptic when T5 mounts (light per falling book comes with the topple, Phase 3) | The store also runs from hydrate, when the phone may be in a pocket |
| 2 | T4 goal card: until Phase 4's goal check it shows focused hours since the win goal was set; hidden with no win goal, and the today card then fills the row | Phase 4.4 makes it real; no goal exists before onboarding |
| 2 | T2/T3/T4/T5 in Phase 2 show Clio on the shelf only; T3's Clio stands centred (no lean) until BookStack | PHASES 2.7/2.8 |
| 2 | Sounds: audio mode `interruptionMode: 'mixWithOthers'`, `shouldPlayInBackground: false`, `playsInSilentMode: false` | expo-audio 58 option names (rule 6) |
| 2 | **No PNGs** (Sravan, 5 Dec 2026): every Clio comes from its own mood's Lottie; a failed file leaves the canvas empty; `ClioStill` holds the Lottie's first loop frame. The PNG request is dropped from Waiting on Sravan | Sravan |
| 2 | `ink-muted` stays `#766E62`; the DESIGN §20 q3 contrast question is closed | Sravan: "it's fine" |
| 3 | No `pop` for book 1: start already plays `ching`; the pop plays for book 2 onward as each slides in | Two sounds at once on start; CLAUDE 21.5 lists start as `ching` |
| 3 | "Seen live" for the slide, hop and pop = T2 focused and the app active for 1.5 s+; otherwise new books are just there | CLAUDE 21.5: no sound for books earned while away or locked |
| 3 | T3 lean: while `clio_excited` has no lean markers, Clio is rotated −8° about its bottom-left, as in the mockup; with lean art, no rotation | Mockup T3; avoids double-leaning once the art arrives |
| 3 | Topple: books rotate about their centre while moving to the fallen spot (DESIGN: about the bottom corner); settle 2° back over 60 ms | Same look, much simpler maths |
| 3 | Fallen books are drawn 26 high even when the stack was compressed (the height eases over the fall); books past the 6 drawn fade out | toppleLayout is measured in 26-high books |
| 3 | Compression above 6 books starts with the hop (240 ms) instead of strictly before it | Book 1 lands on start with no crouch marker, so there is no "before" |
| 3 | The menu and subject sheets live in `AppTopBar`, so they open from T1–T5; sheets over the timer drop Clio to the ambient hover | One place for the top bar's behaviour |
| 3 | Subject long-press menu is Android's `Alert` (cancel / rename / delete); rename edits the chip in place; a duplicate name selects the existing subject | RN has no native context menu without a package |
| 3 | New copy keys: `subjects.cancel`, `a11y.book` ("book {n} of {total}") | Rule 4 |
| 3 | T4 / T5 leave with `router.dismissTo('/')` instead of `replace('/')`, so the timer screen underneath is reused (no second timer screen in the stack) | expo-router 58 API; keeps T3's stack continuous |
| 3 | T4 and T5 text and buttons use DESIGN §12.8's fade timings; T5's text and buttons wait for the topple. Not built: T2 → T4 canvas 120 → 130 morph, T4 → T3 lean arc, T3 → T1 timer-block crossfade, the 300 ms theme crossfade | Separate screens / no package for colour crossfades; the end states are right |
| 3 | Reduce motion is one app-wide value (a small zustand store, `initReduceMotion()` in `_layout.tsx`), read by `useReduceMotion()` in every animated component | PHASES 3.7 |
| 3 | Pages (stats, goals, settings) use the native stack's `slide_from_right`, 320 ms; the menu sheet closes first, then the page opens | DESIGN §12.7 |
| 3 | New `src/ui/FadeIn.tsx` (fade + rise 12, 240 ms) for entering text, listed in CLAUDE.md 3 instead of the removed `ClioOnShelf.tsx` | DESIGN §12.7 "Text entering" |

## Log

One line per finished phase or per deviation (format: `YYYY-MM-DD · phase N · what happened`).

- 2026-10-25 · phase 0 · done. Expo SDK 58 (RN 0.88). tsc, jest, expo-doctor pass. Prebuild shows targetSdkVersion 36, applicationId cliocus.cliona.app; android/ios removed again.
- 2026-10-25 · phase 0 · the SDK 58 template puts its example code in src/ (src/app, src/components, src/hooks, src/constants, src/global.css); deleted those instead of root app/components/…. Also deleted the template's AGENTS.md because it says routes live in src/app, which contradicts CLAUDE.md 3.
- 2026-10-25 · phase 0 · `npx expo install … -- --save-dev` put jest, jest-expo and @types/jest under dependencies; moved them to devDependencies with the same versions. package.json name set to cliocus. Prebuild rewrote the android/ios scripts to expo run:*; put back the template's expo start --android/--ios.
- 2026-10-25 · phase 0 · create-expo-module made no view/example files, only src/ (module, types, web stub); deleted src/ and kept expo-module.config.json, android/, ios/.
- 2026-10-25 · phase 0 · LottieView has no accessibilityLabel prop, so ClioAnim wraps it in a View with the label.
- 2026-10-25 · phase 0 · usePalette(theme = 'system') takes the theme setting as an argument for now; Phase 2 switches it to read the settings store (marked // PHASE 2).
- 2026-10-25 · phase 0 · DESIGN.md and assets/clio/*.png were not in the repo. registry.ts requires the PNGs, so Metro won't bundle until Sravan adds them.
- 2026-10-25 · phase 1 · done. 5 suites, 27 tests green; tsc passes.
- 2026-10-25 · phase 1 · TypeScript 6 defaults `types` to [], so tsc couldn't see jest globals; added `"types": ["jest"]` to tsconfig.json.
- 2026-10-25 · phase 1 · Phase, TimerState, EngineSettings live in core/types.ts (with Pending); engine.ts imports and re-exports them, rest of engine.ts is the CLAUDE.md 10 code verbatim.
- 2026-10-25 · phase 1 · pickLine refills the bag at most once per call if every remaining id is skipped for missing slots, so valid lines aren't lost to an empty bag; returns '' only if a full refill yields nothing.
- 2026-10-25 · phase 1 · stats.bySubject returns { subjectId, seconds }[] (names joined in by the screen); bestHour returns '' when there's no data. progressHours(goal, sessions) is the pure version of the DB sum.
- 2026-12-05 · phase 2A · done. tsc passes; jest 8 suites, 75 tests green. `npx expo export --platform android` bundles (all Clio JSON and PNG requires resolve). On-phone checks are on the Review list.
- 2026-12-05 · phase 2A · node_modules was missing and Node isn't on PATH in this shell; ran `npm ci` with `C:\Program Files\nodejs` prepended. No package added or changed.
- 2026-12-05 · phase 2A · git init; baseline commit `baseline before phase 2`. No remote configured (Waiting on Sravan).
- 2026-12-05 · phase 2A · deleted `Focus timer for Cliona-handoff/` (its mockup and support.js were identical to `design/`). Only the archived docs in `design/archive/` mention it; left as history.
- 2026-12-05 · phase 2A · Lottie check: all six are 60 fps, 350×328 (16:15), 3–20 KB each. Markers: excited `intro` 0–90, `idle` 91–126; flustered `intro` 0–77, `loop` 78–129; focused `intro` 0–89, `loop` 90–359; unimpressed `intro` 0–155, `loop` 156–341; neutral and peek have none. Each also carries a dotLottie state machine (`s/main.json`), which the app ignores. Missing markers → Waiting on Sravan.
- 2026-12-05 · phase 2A · `segments.test.ts` needs Node's fs/zlib types: added `/// <reference types="node" />` to that test only (`@types/node` is already installed via jest), so app code still can't see Node globals.
- 2026-12-05 · phase 2A · the temporary `app/index.tsx` is now a Clio check screen (six moods, "next" cycles them); Phase 2 replaces it. `useReduceMotion` in `src/clio/` is marked `// PHASE 3` for the app-wide value.
- 2026-12-05 · phase 2 · CLAUDE.md rule 10 now says (Sravan) how the UI looks follows `design/` strictly; the type scale and every Phase 2 screen copy the mockup's values.
- 2026-12-05 · phase 2 · done. tsc passes; jest 9 suites, 83 tests green (new: timer store flows with an in-memory fake DB). `npx expo export --platform android` bundles, sounds included. On-phone checks are on the Review list.
- 2026-12-05 · phase 2 · `npx expo install expo-audio` added expo-audio and its config plugin to app.json. **A new dev build is needed** (expo-audio is native).
- 2026-12-05 · phase 2 · the sound files weren't played here (no phone); if either fails to load or sounds distorted, convert to 16-bit 44.1 kHz WAV and log it (CLAUDE.md 21.5). A missing file makes `sound.ts` skip silently.
- 2026-12-05 · phase 2 · `appState.ts` compares the native screen-off time with real `Date.now()`, while the leave itself is stamped with `now()` (the dev clock), so the dev clock offset can't make a lock look like a leave.
- 2026-12-05 · phase 2 · removed every PNG use (registry, ClioAnim fallback, ClioStill) per Sravan; `assets/clio/*.png` stay in the repo but nothing loads them.
- 2026-12-05 · phase 3 · done. tsc passes; jest 9 suites, 85 tests green (new: `placeBooks`, `restRow`). `npx expo export --platform android` bundles. BookStack (stack, rest, toppled; hop, filing, topple, restore), T3 rest panel fade, T5 fades after the topple, subject and menu sheets, BackHeader, stub pages, keep-awake, app-wide reduce motion. On-phone checks are on the Review list.
- 2026-12-05 · phase 3 · dark mode needed no screen changes: every paper screen already reads `usePalette()`; a grep finds no hex or rgba outside `theme.ts`.
- 2026-12-05 · phase 3 · menu row icons are copied from the mockup's inline SVGs (as the other icons) rather than lucide's BarChart3 / Target / SlidersHorizontal / MessageCircle, which draw differently.
