ARCHIVE, do not read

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
- [x] 0.5 Replace the module's Kotlin file with the code in `docs/spec/12-leave-detection.md` (12.1). Write `modules/screen-state/index.ts`:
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
- [x] 0.7 Write `app.json` changes, `eas.json` and `package.json` scripts + jest preset per `docs/spec/19-app-config.md`. Put the package name from the Decisions table into `android.package`.
- [x] 0.8 Create every folder in `docs/spec/03-repo-layout.md`. Write `src/config.ts` (`docs/spec/04-config.md`), `src/theme.ts` (`docs/spec/05-theme.md`, including `usePalette`), `src/copy.ts` (`docs/spec/18-copy.md`).
- [x] 0.9 Write `src/ui/T.tsx`, `src/ui/Screen.tsx`, `src/ui/Button.tsx`, `src/clio/registry.ts`, `src/clio/ClioAnim.tsx` (`docs/spec/06-ui-components.md` and `docs/spec/07-clio.md`).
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
- [x] 1.2 `src/core/engine.ts`: exactly the code in `docs/spec/10-timer-engine.md`.
- [x] 1.3 `src/core/leave.ts`: `isLock` from `docs/spec/12-leave-detection.md` (12.2).
- [x] 1.4 `src/core/format.ts`: functions in `docs/spec/18-copy.md` (bottom).
- [x] 1.5 `src/core/lines.ts`: `bucket(min)`, `pickLine(...)` per `docs/spec/16-clio-lines.md` (16.2). Bag IO is an interface `{ get(key): {remaining: string[]; lastShown: string|null} | null; save(key, remaining, lastShown): void }` so tests use an in-memory map. (The DB version is async; `lineService` loads the bag first and saves after, so the core function stays sync.)
- [x] 1.6 `src/core/stats.ts`: `heatmap`, `bestHour`, `longest`, `total`, `bySubject` per `docs/spec/17-screens.md` (S1).
- [x] 1.7 `src/core/goals.ts`: `checkGoal`, `progressHours`, `daysLeft`, `isMissed` per `docs/spec/13-goals.md`.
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
- [x] 2A.3 Read `DESIGN.md` v2.1 fully. Compare it with CLAUDE.md sections 1–20 (now `CLAUDE.md` §1 and `docs/spec/`). For each difference in looks, motion, Clio, copy, session rules, components or screens, update CLAUDE.md to match v2.1 (v2.1 wins). Notable v2 changes: session rules §1.1 (grace period, give up, long rest, 2 h session end), semantic light/dark tokens §5, ClioStage hover tiers §12.3, six-mood Lottie standard §13, new states and screens §11. Keep CLAUDE.md's exact-code style. Add one line per changed section to the Decisions log.
- [x] 2A.4 Update `src/config.ts`, `src/theme.ts`, `src/copy.ts` and `src/core/` to match the updated CLAUDE.md. Update or add tests for any changed rule (e.g. grace period, books at 0/5/10/15/20).
- [x] 2A.4a Leave roasts (`docs/spec/16-clio-lines.md` (16.3)): add `pct?` and `today?` to `Line` and `pct?`, `doneToday?` to `LineCtx` in `src/core/types.ts`; add `pctBucket` and `todayBucket` and the new filter and bag key to `src/core/lines.ts`; write the tests listed in 16.3 (extend `lines.test.ts`, add `roasts.test.ts` for the file check; if JSON imports fail in jest or `tsc`, enable `resolveJsonModule` in `tsconfig.json` and log it). `content/leave-roasts.en.json` is already in the repo: don't rewrite the lines, only fix a failing check and log it.
- [x] 2A.5 Clio: replace `src/clio/registry.ts` and `ClioAnim.tsx` with the v2.1 approach (`docs/spec/21-update-1-dec-2026.md` (21.2)): all six moods as Lottie with PNG fallback, played only inside a `ClioStage` with the hover. Check each `.lottie` file's markers against `DESIGN.md` §13.3 and log what you find.
- [x] 2A.6 Check the Lottie files open and play in the dev build. Make sure `metro.config.js` accepts `.lottie`.
- [x] 2A.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** play each Clio mood in the app and check it looks right and hovers.

---

## Phase 2 — Data, stores, notifications, timer flow

- [x] 2.1 `src/db/db.ts` (`getDb()` opens `focus.db` once), `src/db/migrations.ts` (migration 1 from `docs/spec/08-data.md`, `migrate()`).
- [x] 2.2 All repo files in `src/db/` except `backup.ts` (`docs/spec/08-data.md`).
- [x] 2.3 `src/core/debugTime.ts`: `now()` = `Date.now() + offsetMs` (offset is always 0 outside `__DEV__`), `addDays(n)`. The stores and services read the time only through `now()`. Then `src/store/settings.ts`, `src/store/timer.ts` with every action in `docs/spec/11-timer-store.md`. The goal check inside `onFocusCompleted` is a stub that returns `{ milestoneLine: null, justWon: false }` until Phase 4; mark it `// PHASE 4`.
- [x] 2.4 `src/services/lineService.ts`, `src/services/notifications.ts` (setup + `syncNotifications`), `src/services/appState.ts` (`docs/spec/12-leave-detection.md` (12.3)), `src/services/haptics.ts` (`light()`, `success()`, `warning()`, all no-ops when `settings.haptics` is false). `lineService` also loads `content/leave-roasts.en.json` and drops the starter `leave` lines (`docs/spec/16-clio-lines.md` (16.3)). `handleReturn` passes `pct` and `doneToday` to `pickLine` (`docs/spec/11-timer-store.md`); `countCompletedToday(now)` is in `src/db/sessions.ts` (task 2.2).
- [x] 2.5 Final `app/_layout.tsx`: fonts → `migrate()` → `settings.load()` → `timer.hydrate(Date.now())` → notification setup → start AppState listener → render Stack. Pending-screen routing per `docs/spec/11-timer-store.md`. (Onboarding redirect comes in Phase 4.)
- [x] 2.6 UI components: `QuietLink`, `IconButton`, `RoundIconButton`, `Card`, `InfoChip`, `SpeechChip`, `SubjectChip`, `ProgressBar`, `TimerDigits`, `TopBar`.
- [x] 2.7 `app/index.tsx` with T1, T2 (running and paused) and T3 per `docs/spec/17-screens.md`. In this phase the stack area shows only the shelf line and `ClioAnim` sitting on it (BookStack comes in Phase 3). The subject chip and menu button do nothing yet.
- [x] 2.8 `app/done.tsx` (T4) and `app/left.tsx` (T5) per `docs/spec/17-screens.md`, with the stack area again shelf + Clio only. Excuse flow works.
- [x] 2.9 Sounds (`docs/spec/21-update-1-dec-2026.md` (21.5)): `npx expo install expo-audio`. Write `src/services/sound.ts` (`pop()`, `ching()`; preloaded once; mixes with other audio; no-op when `settings.sounds` is false). Play `ching()` on Start and when a focus round completes live in the 1-second tick (never from `hydrate` or `handleReturn`). Add `sounds` (bool, default true) to `src/db/settings.ts` and `src/copy.ts`. The two files are already in the repo: `assets/sounds/pop.wav` and `assets/sounds/ching.wav` (24-bit stereo WAV; see `docs/spec/21-update-1-dec-2026.md` (21.5)). If either fails to load or sounds distorted on the phone, convert it to 16-bit 44.1 kHz WAV, keep the name, and log it. If a file is ever missing, make the service skip silently and log it. Note in the log that a new dev build is needed.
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
