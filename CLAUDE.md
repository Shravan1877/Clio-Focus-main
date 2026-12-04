# CLAUDE.md — Cliocus (timer app)

This file describes the whole app exactly. `PHASES.md` says what to build, in what order. `DESIGN.md` **v2.1** (the focus timer's design spec, in this repo) is the visual reference. `design/Focus Timer Mobile UI.dc.html` is the HTML mockup of every screen (see rule 10).

**Read section 21 first.** It records what changed on 1 Dec 2026 (design v2, the six Clio Lotties, the cosmetics kit, streaks and achievements). Where section 21 and an older section disagree, section 21 wins.

---

## 0. Rules for the coding agent (read first, every session)

1. Open `PHASES.md`. Start at the first phase that is not `[x]` and keep going, phase after phase, **hands-free** (see `PHASES.md` → "How to run"). Don't wait for Sravan between phases.
2. Build exactly what this file says. Use the file paths, names, numbers, colours and copy given here. Do not redesign, rename, add features, or "improve" anything.
3. Do not add any package that is not listed in section 2. Install Expo and React Native packages with `npx expo install <name>` only (it picks versions that match the SDK). Never type version numbers by hand.
4. All user-facing text comes from `src/copy.ts` or `content/lines.en.json`. Never write UI text inline in a component.
5. All colours, sizes and fonts come from `src/theme.ts`. Never write a hex value or font name in a component.
6. If an API named here doesn't exist in the installed package version, read that package's type definitions in `node_modules`, use the closest equivalent, and write one line about it in the log at the bottom of `PHASES.md`. Do not switch libraries.
7. If something is unclear or two docs disagree on a small thing, pick the option that matches `DESIGN.md` v2.1 and the mockup, write it in the Decisions log in `PHASES.md`, and keep going. **Stop and ask only** for the cases in `PHASES.md` → "Stop and ask only for these".
8. At the end of a phase: run `npx tsc --noEmit` and `npx jest`. Both must pass. Then tick the phase's tasks in `PHASES.md`, add a log line, add the phase's checks to the **Review list** in `PHASES.md`, commit, and start the next phase.
9. Clio is always "it". Never "she" or "he", in code comments too.
10. For any UI work (layout, spacing, colours, type, components, states, animation), use the design references. Do not guess or invent a UI:
    - `DESIGN.md`: the written design spec.
    - `design/Focus Timer Mobile UI.dc.html` (with `design/support.js`): the mockup of every screen. Before building or changing a screen, read that screen's markup and CSS in this file, plus anything it imports (e.g. `support.js`). Read the source; don't render it or take screenshots.
    - Order of authority: section 21 of this file first, then `DESIGN.md` v2.1, then the rest of this file, then the mockup. `DESIGN.md` v2.1 is newer than sections 1–20 (they were written from v1): where they disagree on looks, motion, Clio, copy or session rules, follow `DESIGN.md` and update the section here to match (phase 2A does this once).
    - Anything none of them covers: decide in the spirit of `DESIGN.md`, log it, keep going (rule 7).
    - Already decided (don't ask about these):
      - Platform: Android first. DESIGN.md's "iOS-first" and its 390 × 844 artboard are only the mockup's frame. Build for Android screen sizes (section 1).
      - App name: Cliocus. Wherever DESIGN.md or the mockup says `{app}`, use `APP_NAME` from `src/config.ts`.
      - O1 headline: "Ohh so you wanna focus fr..." (`copy.hello.title`), keeping that exact casing. It is the signed-off exception to the all-lowercase rule.
    - Clio images come from `assets/clio/` and `assets/lottie/` only, never from `design/`.

---

## 1. What the app is

A free focus timer for students, in the voice of Clio (the mascot from Cliona). While the user focuses, Clio stacks books (1 book per 5 minutes). If the user leaves the app mid-focus, the stack falls over and Clio says something dry. Finished stacks go on a shelf in Stats.

Fixed rules:
- Free. No ads, no premium, no in-app purchases, no billing code.
- No account, no server, no analytics, no crash reporting that sends data. Everything stays on the phone.
- No AI calls. Every Clio line is pre-written in `content/lines.en.json`.
- Cliona is mentioned in exactly two places: the "talk to clio" menu row, and one line on the round-done screen at most once a day.
- Android first. iOS must not be blocked, but iOS-specific work is not in scope.

---

## 2. Stack and packages

| Part | Choice |
|---|---|
| Framework | Expo (latest SDK), React Native, TypeScript strict |
| Routing | expo-router (file-based, in `app/`) |
| State | zustand |
| Database | expo-sqlite (async API: `openDatabaseAsync`, `execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`) |
| Notifications | expo-notifications (local only) |
| Animation (Clio) | lottie-react-native, playing `.lottie` files |
| Animation (UI) | React Native's built-in `Animated` API, `useNativeDriver: true` |
| Drawing | react-native-svg (glow, ground oval, motion lines) |
| Icons | lucide-react-native |
| Font | Nunito via @expo-google-fonts/nunito |
| Other Expo packages | expo-dev-client, expo-build-properties, expo-keep-awake, expo-haptics, expo-audio, expo-file-system, expo-sharing, expo-document-picker |
| Date picker | @react-native-community/datetimepicker |
| Native code | One local Expo module: `modules/screen-state` (Kotlin, Android only) |
| Tests | jest-expo + jest |
| Builds | EAS Build, `development` profile, Android APK |

Not allowed: Rive, Reanimated (don't import it even though the template ships it), any UI kit, any state library other than zustand, any analytics or ads SDK.

Android: `targetSdkVersion` must be 36 or higher (Google Play rule since 31 Aug 2026). Set it with expo-build-properties (section 15).

---

## 3. Repo layout

```
/
├─ CLAUDE.md  PHASES.md  DESIGN.md
├─ app.json  eas.json  metro.config.js  package.json  tsconfig.json
├─ app/
│  ├─ _layout.tsx            root: fonts, db, hydrate, AppState, notifications, pending-screen router
│  ├─ index.tsx              T1/T2/T3 timer screen
│  ├─ done.tsx               T4 round done
│  ├─ left.tsx               T5 you left
│  ├─ stats.tsx              S1
│  ├─ goals.tsx              G1
│  ├─ goal-won.tsx           G2
│  ├─ settings.tsx           P1
│  └─ onboarding/
│     ├─ hello.tsx           O1
│     ├─ goals.tsx           O2
│     ├─ win.tsx             O3
│     └─ notify.tsx          O4
├─ assets/
│  ├─ clio/clio_neutral.png  clio_flustered.png  clio_excited.png
│  └─ lottie/                .lottie files go here (added later by Sravan)
├─ content/lines.en.json     all Clio lines
├─ modules/screen-state/     local Expo module (Kotlin)
└─ src/
   ├─ config.ts  theme.ts  copy.ts
   ├─ core/                  pure logic, no React Native imports, fully unit-tested
   │  ├─ engine.ts  leave.ts  lines.ts  stats.ts  goals.ts  format.ts  types.ts
   │  └─ __tests__/engine.test.ts  lines.test.ts  stats.test.ts  goals.test.ts  format.test.ts
   ├─ db/
   │  ├─ db.ts  migrations.ts
   │  └─ sessions.ts  leaves.ts  goals.ts  subjects.ts  settings.ts  bags.ts  timerState.ts  backup.ts
   ├─ store/timer.ts  store/settings.ts
   ├─ services/notifications.ts  services/appState.ts  services/haptics.ts  services/sound.ts  services/lineService.ts
   ├─ clio/registry.ts  clio/ClioAnim.tsx
   └─ ui/
      ├─ T.tsx  Screen.tsx  TealScreen.tsx  Button.tsx  QuietLink.tsx  IconButton.tsx  RoundIconButton.tsx
      ├─ Card.tsx  ChoiceCard.tsx  InfoChip.tsx  SpeechChip.tsx  SpeechCard.tsx  SubjectChip.tsx
      ├─ ProgressBar.tsx  Segmented.tsx  Stepper.tsx  Toggle.tsx  Sheet.tsx  BackHeader.tsx
      ├─ TimerDigits.tsx  TopBar.tsx  BookStack.tsx  MiniStack.tsx  Heatmap.tsx  SubjectBars.tsx  ShelfRow.tsx
      └─ sheets/SubjectSheet.tsx  sheets/MenuSheet.tsx
```

---

## 4. `src/config.ts`

```ts
export const APP_NAME = 'cliocus';               // decided. Play listing title: "Cliocus: Focus Timer"
export const CLIONA_URL = 'https://cliona.app';  // placeholder, Sravan sets this
export const BOOK_MINUTES = 5;                   // 1 book = 5 focused minutes
export const LOCK_WINDOW_MS = 1500;              // screen-off within this of backgrounding = lock
export const LEAVE_CHECK_DELAY_MS = 1000;        // wait before classifying a background event
export const NUDGE_AFTER_MS = 5000;              // "get back here" notification delay
export const IDLE_OPEN_HOURS = 48;               // app opened after this long = idle_open line
export const STACK_AREA_H = 260;                 // stack area height on the timer screen
export const MAX_BOOK_H = 24;
export const MIN_BOOK_H = 12;
export const NOTIF_CHANNEL = 'timer';
```

---

## 5. `src/theme.ts` (write exactly this)

```ts
export const light = {
  bg: '#F5F1E8', surface: '#FFFFFF', line: '#E5DFD0', lineStrong: '#D6CEBC',
  ink: '#2B2622', inkSoft: '#5C554B', inkMuted: '#766E62', iconMuted: '#9A9284', linkUnderline: '#C9C1B0',
  orange500: '#F5821F', orange700: '#C9650F', orange300: '#EFAE73', orange200: '#F6C79C', orange100: '#FDE6CF',
  teal500: '#39AAAA', teal700: '#2B8888', teal300: '#8DBFB5', teal200: '#A8D2CA', teal100: '#DCEDE9', tealInk: '#2B5E5E',
  dim: 'rgba(43,38,34,0.45)',
};
export const dark: typeof light = {
  bg: '#121722', surface: '#1A2030', line: '#2A3244', lineStrong: '#2E3648',
  ink: '#EDE9E0', inkSoft: '#9AA0AD', inkMuted: '#9AA0AD', iconMuted: '#6F7686', linkUnderline: '#2A3244',
  orange500: '#F5821F', orange700: '#C9650F', orange300: '#4A3420', orange200: '#4A3420', orange100: '#2E2318',
  teal500: '#39AAAA', teal700: '#2B8888', teal300: '#3A6666', teal200: '#2C5050', teal100: '#1D3333', tealInk: '#EDE9E0',
  dim: 'rgba(0,0,0,0.55)',
};
export type Palette = typeof light;

export const brand = {
  tealBg: '#02919C', tealGlow: '#029DA9', shadowTone: 'rgba(0,50,60,0.30)',
  decoFill: 'rgba(255,255,255,0.13)', decoRing: 'rgba(255,255,255,0.22)', decoLine: 'rgba(255,255,255,0.32)',
  white: '#FFFFFF',
};

export const shadow = {
  card: '0 8px 24px rgba(0,50,60,0.22)',
  button: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 10px 20px rgba(0,50,60,0.28)',
  focus: '0 0 0 3px rgba(255,255,255,0.6), 0 12px 32px rgba(0,50,60,0.28)',
};

export const radius = { pill: 27, circle: 26, lg: 18, md: 16, tile: 15, sm: 14, chip: 12, book: 6, pip: 5 };
export const space = { xs: 6, s: 8, m: 10, l: 12, xl: 14, x2: 18, x3: 22, x4: 26, x5: 28 };
export const pad = { screen: 20, onboarding: 24, ctaBottom: 44 };

export const font = {
  w500: 'Nunito_500Medium', w600: 'Nunito_600SemiBold', w700: 'Nunito_700Bold',
  w800: 'Nunito_800ExtraBold', w900: 'Nunito_900Black',
};

// variant: [fontFamily, size, lineHeight, letterSpacing]
export const type = {
  display:   [font.w900, 36, 40, 0],
  h1:        [font.w900, 30, 34, 0],
  h1card:    [font.w900, 26, 30, 0],
  digits:    [font.w900, 84, 92, 0],
  button:    [font.w900, 19, 22, 0.4],
  cardTitle: [font.w900, 21, 24, 0],
  section:   [font.w900, 20, 24, 0],
  bodyLg:    [font.w600, 18, 26, 0],
  body:      [font.w600, 16, 23, 0],
  bodyBold:  [font.w700, 19, 26, 0],
  item:      [font.w800, 16, 20, 0],
  label:     [font.w800, 13, 17, 0],
  micro:     [font.w800, 11, 14, 0.66],
  small:     [font.w600, 12, 16, 0],
  link:      [font.w800, 15, 20, 0],
} as const;
export type TypeVariant = keyof typeof type;
```

Android ignores `fontWeight` on custom fonts, so weight is always chosen by `fontFamily`. Never set `fontWeight`.

`usePalette()` hook (in `src/theme.ts`): returns `dark` if the `theme` setting is `dark`, or `system` and `useColorScheme()` is `dark`; otherwise `light`. Onboarding and teal screens ignore it and always use `light` + `brand`.

---

## 6. UI components (`src/ui/`)

All sizes are density-independent pixels. "Edge" = a darker `borderBottomWidth`.

| Component | Spec |
|---|---|
| `T` | `<T v="body" color="ink">`. Applies `type[v]`. `color` is a palette key, default `ink`. Prop `center`, `numberOfLines`. |
| `Screen` | Full-screen `View`, `backgroundColor: palette.bg`, top inset = safe area top, StatusBar style matches theme. Children laid out in a column. |
| `TealScreen` | `brand.tealBg` background. Renders: glow (svg circle r=220, radial gradient `tealGlow` 0% → `rgba(2,157,169,.6)` 45% → transparent 100%) centred on the Clio slot; 5 bubbles at fixed spots: `{top:110,left:28,s:18} {top:180,right:34,s:26} {top:430,left:20,s:12} {bottom:230,right:24,s:22} {bottom:170,left:40,s:9}` (circle, fill `decoFill`, 2px `decoRing`); a pair of motion lines (svg arcs, 28×40, stroke 3.5 `decoLine`, round caps) 16px left and right of the Clio slot. Decoration has `pointerEvents="none"` and sits below all content. Prop `clioTop` (y of Clio slot centre). |
| `Button` | Props `label`, `onPress`, `kind: 'primary' \| 'secondary'`, `onTeal?: boolean`, `disabled?`. Height 60 total, radius 18, full width. Primary: face `orange500`, `borderBottomWidth 4` `orange700`. Secondary: `teal500` / `teal700`. Label `T v="button" color="ink"`, centred. Pressed: `borderBottomWidth 0`, `height 56`, `marginTop 4`. Inner highlight: a 2px `rgba(255,255,255,.28)` View along the top inside edge. `onTeal`: add `boxShadow: shadow.button`. Disabled: opacity 0.45, no press. |
| `QuietLink` | `T v="link"`, ink, underline drawn as a 2px `linkUnderline` View 4px under the text, width = text width. Min hit area 44 high. |
| `IconButton` | 40×40, radius 14, 2px `line` border, `surface` face (on teal: `light.bg` face + `boxShadow: shadow.card`). Lucide icon 22, strokeWidth 2.4, `ink`. Hit slop to 44. |
| `RoundIconButton` | 52 circle, `surface` face, 2px `line` border, 4px `line` bottom edge. Icon 22, stroke 2.4. Pressed like Button. |
| `Card` | `surface`, 2px `line`, 4px `line` bottom edge, radius 18, padding 14 vertical / 16 horizontal. |
| `ChoiceCard` | Props `title`, `icon`, `tone: 'orange'\|'teal'\|'plain'`, `selected?`, `onPress`. Height 120, radius 18, padding 18/16. Orange: `orange100` face, 2px `orange200`, 5px `orange300` edge. Teal: same with teal. Plain: `light.bg` face, 2px `line`, 5px `line` edge. Icon tile 44×44 radius 14, face `orange500`/`teal500`, 3px `orange700`/`teal700` edge, icon 22 ink. Title `T v="cardTitle"`. Selected: tone becomes orange, plus a 24 circle check badge (orange500 face, 2px orange700, white-free: check icon ink 14) at top 10 right 10. On teal add `boxShadow: shadow.card`. |
| `InfoChip` | Height 34, radius 12, `surface`, 2px `line`, padding 0/12, gap 6. Optional 16px icon or 8px dot (prop `dot`: palette key). Text `T v="label"`. |
| `SpeechChip` | Face `palette.bg` (on teal: `light.bg` + `boxShadow: shadow.card`), 2px `line`, radius 16, padding 9/16, text `T v="item"`, max width = screen − 48. |
| `SpeechCard` | `light.bg`, 2px `line`, radius 18, padding 18/22, `boxShadow: shadow.card` on teal only. Props `title` (`h1card`), `sub` (`body`, inkSoft), `tail?: boolean` (a 16×16 square, same fill and border, rotated 45°, centred on the top edge, top -9). |
| `SubjectChip` | Height 34, radius 12, `teal100` face, 2px `teal200`, padding 0/12, text `label`, trailing chevron-down 14. |
| `ProgressBar` | Height 12, radius 6. Track: `line` (or `rgba(0,50,60,.28)` when `onTeal`). Fill: `teal500` with 3px inner bottom `teal700` (or `light.bg` with 3px `line` when `onTeal`). Prop `fill?: 'teal'\|'orange'` (orange = `orange500`/`orange700`). Prop `value` 0–1. Prop `animate?` → width animates from previous value over 700ms. |
| `Segmented` | Height 40, radius 14, `surface`, 2px `line`, padding 3. Segments equal width. Selected: `teal100` face, 2px `teal200`, radius 11, text `label`. Unselected: transparent, text `label` inkMuted. |
| `Stepper` | Row: `IconButton` minus, value text `item` (min width 120, centred), `IconButton` plus. Props `value, min, max, step, format(v)`. |
| `Toggle` | 52×32, radius 16. On: `teal500` track + 3px `teal700` bottom edge, knob 24 `light.bg` at right. Off: `line` track + 3px `lineStrong` edge, knob left. |
| `Sheet` | RN `Modal` transparent, `animationType="slide"`. Backdrop `dim`, tap closes. Panel: `bg`, top radius 18, 2px `line` top border, padding 20 / 20 / 34. Grab handle 40×5 radius 3 `line`, centred, 10 from top. |
| `BackHeader` | Height 64, padding 0/20, 2px `line` bottom border. Back chevron icon button (no border, 44 hit) + title `T v="section"`. |
| `TimerDigits` | Renders `mm:ss` with `T v="digits"`. Each digit in a fixed-width box (width 52), colon box width 24, so digits never shift. |
| `TopBar` | Height 56, padding 0/20, row, space-between. Left: `IconButton` (menu icon). Centre: `SubjectChip`. Right: `InfoChip` with 8px `teal500` dot + "`{dur}` today". |
| `BookStack` | Section 9. |
| `MiniStack` | Same as BookStack at 0.25 scale, no Clio, max 8 books, label under it `micro`. |
| `Heatmap` | Section 12. |
| `SubjectBars` | Rows: name `label` (width 90), track (height 10 radius 5 `line`) with fill `teal500` width = value / max, time `label` right (width 64, right-aligned). Top 5. |
| `ShelfRow` | Horizontal `ScrollView`, gap 12, padding-right 20, shows MiniStack per completed session (newest first, last 20). |

Press feedback everywhere is the instant edge collapse. No ripple, no opacity flash.

---

## 7. Clio (`src/clio/`)

Moods: `neutral`, `flustered`, `excited`, `focused`, `unimpressed`.

`registry.ts`:
```ts
type Entry = { kind: 'png'; src: number } | { kind: 'lottie'; src: number; ratio: number };
export const clio: Record<Mood, Entry> = {
  neutral:     { kind: 'png', src: require('../../assets/clio/clio_neutral.png') },
  flustered:   { kind: 'png', src: require('../../assets/clio/clio_flustered.png') },
  excited:     { kind: 'png', src: require('../../assets/clio/clio_excited.png') },
  focused:     { kind: 'png', src: require('../../assets/clio/clio_neutral.png') },   // placeholder art
  unimpressed: { kind: 'png', src: require('../../assets/clio/clio_flustered.png') }, // placeholder art
};
```
When Sravan adds a `.lottie` file, he changes that mood's line to `{ kind: 'lottie', src: require('../../assets/lottie/clio_<mood>.lottie'), ratio: <h/w> }`. Nothing else changes.

`ClioAnim.tsx` props `{ mood, width, loop = true, autoPlay = true }`:
- png: `<Image source={src} style={{ width, height: width * ratio }} resizeMode="contain" />`, ratio from `Image.resolveAssetSource(src)` (`height / width`).
- lottie: `<LottieView source={src} autoPlay loop style={{ width, height: width * ratio }} />`.
- `accessibilityLabel` = `clio, <mood>`.
- If reduce motion is on (`AccessibilityInfo.isReduceMotionEnabled`), Lottie renders with `autoPlay={false}` at progress 0.

Hard rules: never tint, crop, stretch, outline or redraw Clio. Clio has no mouth.

`metro.config.js`: default Expo config plus `config.resolver.assetExts.push('lottie')`.

Floating treatment (teal screens only): under Clio, an svg ellipse (width 0.6 × Clio width, height 16) filled with a radial gradient `rgba(0,50,60,.30)` → transparent, placed 14px below the image. No other shadow on Clio.

---

## 8. Data (`src/db/`)

Database file `focus.db`. Migrations in `migrations.ts` as an array of SQL strings; index + 1 = version. `migrate()` reads `PRAGMA user_version`, runs every later migration inside a transaction, then sets `PRAGMA user_version`. Never edit an old migration; add a new one.

Migration 1:
```sql
CREATE TABLE subjects (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, created_at INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0);
INSERT INTO subjects (id, name, created_at) VALUES (1, 'general', 0);

CREATE TABLE sessions (
  id INTEGER PRIMARY KEY,
  started_at INTEGER NOT NULL,          -- UTC ms
  tz_offset_min INTEGER NOT NULL,       -- -new Date().getTimezoneOffset() at start
  planned_s INTEGER NOT NULL,
  focused_s INTEGER NOT NULL DEFAULT 0,
  ended_at INTEGER,
  outcome TEXT NOT NULL CHECK (outcome IN ('running','completed','left','cancelled')),
  excuse_used INTEGER NOT NULL DEFAULT 0,
  subject_id INTEGER NOT NULL REFERENCES subjects(id));
CREATE INDEX idx_sessions_started ON sessions(started_at);

CREATE TABLE leaves (
  id INTEGER PRIMARY KEY, session_id INTEGER NOT NULL REFERENCES sessions(id),
  left_at INTEGER NOT NULL, back_at INTEGER, counted INTEGER NOT NULL DEFAULT 1);

CREATE TABLE goals (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('exams','studies','biz','work')),
  is_win INTEGER NOT NULL DEFAULT 0,
  target_kind TEXT CHECK (target_kind IN ('hours','exam_date')),
  target_hours REAL, target_date TEXT,  -- YYYY-MM-DD local
  created_at INTEGER NOT NULL, won_at INTEGER, closed_at INTEGER,
  last_milestone INTEGER NOT NULL DEFAULT 0,  -- 0, 25, 50, 75
  missed_seen INTEGER NOT NULL DEFAULT 0);

CREATE TABLE bags (filter_key TEXT PRIMARY KEY, remaining TEXT NOT NULL, last_shown TEXT);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE timer_state (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);
```

Settings keys and defaults (`src/db/settings.ts` returns a typed `Settings` object, filling defaults for missing keys):

| Key | Type | Default |
|---|---|---|
| `onboarded` | bool | false |
| `focusMin` | int | 25 |
| `restMin` | int | 5 |
| `longRestMin` | int | 15 |
| `roundsBeforeLong` | int | 4 |
| `graceS` | int | 8 |
| `language` | `'clean'\|'spicy'` | `clean` |
| `theme` | `'system'\|'light'\|'dark'` | `system` |
| `keepAwake` | bool | false |
| `haptics` | bool | true |
| `sounds` | bool | true |
| `subjectId` | int | 1 |
| `clionaLineDay` | `YYYY-MM-DD` | `''` |

Repo functions (all `async`, all take/return plain objects with camelCase fields):
- `sessions.ts`: `createSession({startedAt, plannedS, subjectId}) → id` (sets tz offset, outcome running) · `finishSession(id, outcome, focusedS, endedAt)` · `reopenSession(id)` (outcome running, ended_at null, excuse_used 1) · `getSession(id)` · `listSessions(fromMs, toMs)` (outcome ≠ running) · `lastFinishedSession()` · `countSessions()` · `countCompleted()` · `sumFocusedSince(ms)` (outcome ≠ running) · `focusedToday(now)` · `countCompletedToday(now)` (outcome completed, ended since local midnight)
- `leaves.ts`: `addLeave(sessionId, leftAt, backAt, counted)` · `uncountLastLeave(sessionId)` · `countLeavesToday(now)` (counted = 1)
- `goals.ts`: `activeGoals()` (closed_at null) · `winGoal()` · `replaceGoals(kinds[], winKind, target)` (closes old active goals, inserts new) · `setWon(id, at)` · `setMilestone(id, m)` · `setMissedSeen(id)`
- `subjects.ts`: `listSubjects()` (archived 0) · `addSubject(name) → id` · `getSubject(id)`
- `settings.ts`: `getSettings()` · `setSetting(key, value)`
- `bags.ts`: `getBag(key)` · `saveBag(key, remaining[], lastShown)`
- `timerState.ts`: `loadTimerState()` (returns default if no row) · `saveTimerState(state)`
- `backup.ts`: section 14

"Today" = from local midnight (`new Date(now); setHours(0,0,0,0)`) to now.

---

## 9. Book stack (`src/ui/BookStack.tsx`)

Props `{ books, plannedBooks, mode: 'stack'|'toppled', clioMood, dark? }`.

- Shelf: a 2px `line` View, width 220, centred, at the bottom of a box of height `STACK_AREA_H`.
- Book height `h = clamp(floor(220 / max(plannedBooks,1)), MIN_BOOK_H, MAX_BOOK_H)`.
- Book i (0 = bottom) width `W[i % 8]`, x offset `X[i % 8]`:
  `W = [138,126,146,132,120,142,128,150]`, `X = [0,6,-5,8,-7,3,-4,5]`.
- Book style: `teal100` face, 2px `teal200` border, 3px `teal300` bottom edge, radius 6. Plain spines, no text.
- Books stack upward from the shelf with no gap.
- Clio (`ClioAnim`, width 120) sits centred on the top book (or on the shelf when `books = 0`).
- `books` is capped at `plannedBooks` for drawing.
- New book animation: when `books` increases while mounted, the new book starts at `translateX -24, opacity 0` and animates to `0, 1` over 320ms (`Easing.out(Easing.cubic)`). Clio's position follows instantly.
- Toppled mode (used on T5): draw `min(books, 6)` books lying across the shelf. Book j: centre x `TX[j]`, rotation `TR[j]`, bottom on the shelf:
  `TX = [-80,-30,22,70,-55,45]`, `TR = [-12,8,-20,15,-6,22]` (degrees). Clio (width 140) sits on the shelf, centred, behind the books (zIndex below).
- Topple animation (T5 mount): each book starts at its stacked position and animates to its toppled position and rotation over 500ms, `Easing.in(Easing.quad)`, book j delayed `j * 40`ms. After the last book, Clio scales 0.9 → 1.05 → 1 (120ms + 120ms). Then the roast line fades in (opacity 0 → 1, translateY 8 → 0, 240ms).
- Reduce motion: all durations 0.

---

## 10. Timer engine (`src/core/engine.ts`, pure)

```ts
export type Phase = 'idle' | 'focus' | 'rest' | 'long_rest';
export interface TimerState {
  phase: Phase;
  phaseStartedAt: number | null;   // ms of the current running segment; null when idle or paused
  phasePlannedS: number;           // full length of the current phase
  elapsedBeforeS: number;          // seconds done before the current running segment
  sessionId: number | null;        // set during focus only
  roundsDone: number;              // completed focus rounds in this cycle
  leftAt: number | null;           // set while a leave is pending
  pending: Pending | null;         // screen the app must show next (section 11)
}
export interface EngineSettings { focusMin: number; restMin: number; longRestMin: number; roundsBeforeLong: number; }

export const initialState = (s: EngineSettings): TimerState =>
  ({ phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, roundsDone: 0, leftAt: null, pending: null });

export const elapsedAt = (t: TimerState, at: number) =>
  t.elapsedBeforeS + (t.phaseStartedAt === null ? 0 : Math.max(0, Math.floor((at - t.phaseStartedAt) / 1000)));
export const remainingAt = (t: TimerState, at: number) => Math.max(0, t.phasePlannedS - elapsedAt(t, at));
export const isPaused = (t: TimerState) => t.phase !== 'idle' && t.phaseStartedAt === null;
export const phaseEndAt = (t: TimerState) =>
  t.phaseStartedAt === null ? null : t.phaseStartedAt + (t.phasePlannedS - t.elapsedBeforeS) * 1000;
export const booksAt = (t: TimerState, at: number) => Math.floor(elapsedAt(t, at) / (BOOK_MINUTES * 60));
export const nextRestIsLong = (t: TimerState, s: EngineSettings) => (t.roundsDone + 1) % s.roundsBeforeLong === 0;

export type EngineEvent =
  | { type: 'focusCompleted'; sessionId: number; endedAt: number; focusedS: number }
  | { type: 'restEnded'; endedAt: number };

export function advance(t: TimerState, now: number, s: EngineSettings): { state: TimerState; events: EngineEvent[] } {
  const events: EngineEvent[] = [];
  let cur = t;
  while (cur.phase !== 'idle' && cur.phaseStartedAt !== null && cur.leftAt === null) {
    const end = phaseEndAt(cur)!;
    if (end > now) break;
    if (cur.phase === 'focus') {
      events.push({ type: 'focusCompleted', sessionId: cur.sessionId!, endedAt: end, focusedS: cur.phasePlannedS });
      const long = nextRestIsLong(cur, s);
      cur = { ...cur, phase: long ? 'long_rest' : 'rest', phaseStartedAt: end,
              phasePlannedS: (long ? s.longRestMin : s.restMin) * 60, elapsedBeforeS: 0,
              sessionId: null, roundsDone: long ? 0 : cur.roundsDone + 1 };
    } else {
      events.push({ type: 'restEnded', endedAt: end });
      cur = { ...cur, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0 };
    }
  }
  return { state: cur, events };
}
```

Round label numbers: during focus and idle, round = `roundsDone + 1` of `roundsBeforeLong`. During rest: "then round `roundsDone + 1`".

---

## 11. Timer store (`src/store/timer.ts`, zustand)

State: `{ t: TimerState, settings: Settings, todayS: number, chipLine: string | null, notifGranted: boolean, hydrated: boolean }`.

Every action ends with: `saveTimerState(t)` → `syncNotifications(t, now)` → `set(...)`.

`Pending` (persisted inside `TimerState`, so a cold start still shows the right screen):
```ts
type Pending =
  | { screen: 'done'; sessionId: number; minutes: number; line: string; goalJustWon: boolean; showClionaLine: boolean }
  | { screen: 'left'; sessionId: number; minutes: number; leftAt: number; leavesToday: number; line: string; excuseAvailable: boolean }
  | { screen: 'goal-won' };
```
`app/_layout.tsx` watches `t.pending`. When it is set and the current route is not `/${pending.screen}`, it calls `router.push('/' + pending.screen)`. The screen clears `pending` through its own action.

Actions (exact behaviour):

- **`hydrate(now)`**: load settings, timer state, subjects. If `t.leftAt !== null` → `handleReturn(now)`. Else run `tick(now)`. Set `todayS = focusedToday(now)`. Set `chipLine`: if `countSessions() = 0` → line from `first_session`; else if `lastFinishedSession().endedAt` is more than `IDLE_OPEN_HOURS` ago → line from `idle_open`; else null. Set `notifGranted` from `Notifications.getPermissionsAsync()`. `hydrated = true`.
- **`tick(now)`**: `advance(t, now, settings)`. For each event: `focusCompleted` → `onFocusCompleted(event)`; `restEnded` → nothing. Save if anything changed.
- **`onFocusCompleted(e)`** (internal): `finishSession(e.sessionId, 'completed', e.focusedS, e.endedAt)`. Run goal check (section 13) → `{ milestoneLine, justWon }`. Line = `milestoneLine ?? pickLine('complete', { focusMin: e.focusedS/60, slots: { minutes } })`. `showClionaLine` = `settings.clionaLineDay !== today` (if true, set `clionaLineDay = today`). Set `pending = { screen: 'done', ... minutes: round(e.focusedS/60) }`. Haptic success. Refresh `todayS`.
- **`start(now)`**: only when `phase = 'idle'`. `id = createSession({ startedAt: now, plannedS: focusMin*60, subjectId })`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: focusMin*60, elapsedBeforeS: 0, sessionId: id, leftAt: null }`. `chipLine = null`. Haptic light. Keep-awake on if `settings.keepAwake`.
- **`pause(now)`**: only in focus and running. `elapsedBeforeS = elapsedAt(t, now)`, `phaseStartedAt = null`.
- **`resume(now)`**: only when paused. `phaseStartedAt = now`.
- **`giveUp(now)`**: only in focus. `finishSession(sessionId, 'cancelled', elapsedAt(t, now), now)`. `t → idle` (phasePlannedS = focusMin*60, elapsedBeforeS 0, sessionId null). Keep-awake off.
- **`skipRest()`**: only in rest/long_rest. `t → idle`.
- **`markLeft(at)`**: only if `phase = 'focus'`, not paused, `leftAt = null`. Set `leftAt = at`.
- **`handleReturn(now)`**: if `leftAt = null` → `tick(now)` and return. `away = now - leftAt`. If `away < graceS*1000` → `leftAt = null`, return. Otherwise:
  1. `focusedS = elapsedAt(t, leftAt)`; `finishSession(sessionId, 'left', focusedS, leftAt)`; `addLeave(sessionId, leftAt, now, 1)`.
  2. `leavesToday = countLeavesToday(now)`; tier = `min(3, leavesToday)` (kept for the T5 chip; leave roasts don't use it, see 16.3).
  3. `pct = clamp(round(focusedS / session.planned_s * 100), 0, 100)`; `doneToday = countCompletedToday(now)` (the round just left has outcome `left`, so it isn't counted). `line = pickLine('leave', { tier, minutes: round(focusedS/60), focusMin: focusedS/60, pct, doneToday, leaves_today: leavesToday })`.
  4. `pending = { screen: 'left', sessionId, minutes: round(focusedS/60), leftAt, leavesToday, line, excuseAvailable: session.excuse_used = 0 }`.
  5. `t → idle` (sessionId null, leftAt null, roundsDone unchanged). Haptic warning. Refresh `todayS`.
- **`useExcuse(now)`**: only when `pending.screen = 'left'` and `excuseAvailable`. `reopenSession(sessionId)`; `uncountLastLeave(sessionId)`. `focusedS = session.focused_s`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: session.planned_s, elapsedBeforeS: focusedS, sessionId, leftAt: null, pending: null }`. Returns the `excuse` line to show as a toast-style SpeechChip on the timer screen for 3s.
- **`clearPending(next?)`**: sets `pending = null`; if `next = 'goal-won'`, sets `pending = { screen: 'goal-won' }`.
- **`setSubject(id)`**: `setSetting('subjectId', id)`; only allowed when idle.

`settings` store (`src/store/settings.ts`): `{ settings, load(), update(key, value) }`. `update` writes the DB and, if the key is a timer length and the timer is idle, sets `t.phasePlannedS = focusMin*60`.

---

## 12. Leave detection

### 12.1 Native module `modules/screen-state`

Created with `npx create-expo-module@latest --local screen-state` (answer prompts with defaults; package `expo.modules.screenstate`). Replace the generated Kotlin module with:

```kotlin
package expo.modules.screenstate

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.PowerManager
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ScreenStateModule : Module() {
  private var lastScreenOffAt: Double? = null
  private var receiver: BroadcastReceiver? = null

  override fun definition() = ModuleDefinition {
    Name("ScreenState")

    OnCreate {
      val ctx = appContext.reactContext ?: return@OnCreate
      val r = object : BroadcastReceiver() {
        override fun onReceive(c: Context?, intent: Intent?) {
          if (intent?.action == Intent.ACTION_SCREEN_OFF) lastScreenOffAt = System.currentTimeMillis().toDouble()
        }
      }
      ContextCompat.registerReceiver(ctx, r, IntentFilter(Intent.ACTION_SCREEN_OFF), ContextCompat.RECEIVER_NOT_EXPORTED)
      receiver = r
    }

    OnDestroy {
      val ctx = appContext.reactContext
      receiver?.let { r -> try { ctx?.unregisterReceiver(r) } catch (_: Exception) {} }
      receiver = null
    }

    Function("isInteractive") {
      val pm = appContext.reactContext?.getSystemService(Context.POWER_SERVICE) as? PowerManager
      pm?.isInteractive ?: true
    }

    Function("lastScreenOffAt") { lastScreenOffAt }
  }
}
```

TypeScript side `modules/screen-state/index.ts` exports `isInteractive(): boolean` and `lastScreenOffAt(): number | null`, and on non-Android platforms returns `true` / `null` without touching native code. Delete any generated view component, web file and example event code from the module.

### 12.2 Classifier (`src/core/leave.ts`, pure)

```ts
export function isLock(o: { platform: string; interactive: boolean; screenOffAt: number | null; bgAt: number }) {
  if (o.platform !== 'android') return true;           // iOS: never roast until an iOS module exists
  if (!o.interactive) return true;
  return o.screenOffAt !== null && Math.abs(o.screenOffAt - o.bgAt) <= LOCK_WINDOW_MS;
}
```

### 12.3 AppState wiring (`src/services/appState.ts`, started once in `_layout.tsx`)

```
on 'background':
  if store.t.phase !== 'focus' or paused → return
  bgAt = Date.now()
  pendingCheck = setTimeout(() => {
    if !isLock({ platform: Platform.OS, interactive: isInteractive(), screenOffAt: lastScreenOffAt(), bgAt })
      store.markLeft(bgAt)
  }, LEAVE_CHECK_DELAY_MS)
on 'active':
  clearTimeout(pendingCheck)
  store.handleReturn(Date.now())
```
Rest phases and paused focus never count as leaving.

---

## 13. Goals (`src/core/goals.ts`, pure + `src/db/goals.ts`)

Kinds and labels: `exams` "ace exams" (icon `GraduationCap`), `studies` "better at studies" (`BookOpen`), `biz` "build a biz" (`Rocket`), `work` "work" (`Briefcase`).

The user picks 1 or 2. The **first one tapped** is the win goal. The other is tracked with no target.

Win target:
- `hours`: `target_hours` (stepper 5–500, step 5, default 50). Progress = `sumFocusedSince(created_at)` / 3600.
- `exam_date`: `target_date` (date picker, min tomorrow) + `target_hours` (stepper 5–500, step 5, default 60). Progress = focused since `created_at` up to the end of `target_date`.

`checkGoal({ goal, doneHBefore, doneHAfter, now })` → `{ milestone: 0|25|50|75|null, justWon: boolean }`:
- `pct = doneHAfter / target_hours * 100`.
- If `won_at` is null and `doneHAfter >= target_hours` (and, for exam_date, today ≤ target_date) → `justWon = true`.
- Else the highest of 25/50/75 that is ≤ pct and > `last_milestone` → `milestone`.

After a focus completes: if `justWon` → `setWon`, and the done screen's "ok" goes to `/goal-won`. If `milestone` → `setMilestone` and use a `goal_progress` line (slots `percent`, `hours_left`, `days_left`) instead of a `complete` line.

Missed: exam date passed, `won_at` null, `missed_seen` 0 → G1 shows the `goal_missed` line and its primary button becomes "set the next one". Opening G1 in that state sets `missed_seen = 1`.

`days_left` = whole days from today to `target_date` (exam) — omit lines using it for `hours` goals.

---

## 14. Backup (`src/db/backup.ts`)

- Android Auto Backup: `app.json` → `android.allowBackup: true`. No code.
- `exportAll()`: JSON `{ app: APP_NAME, version: 1, exportedAt, subjects, sessions, leaves, goals, settings }` (not bags, not timer_state). Write to `new File(Paths.cache, 'cliocus-export.json')` with expo-file-system, then `Sharing.shareAsync(file.uri, { mimeType: 'application/json' })`.
- `importAll()`: `DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })` → read the file text → parse → check `version === 1` and the 5 arrays exist → in one transaction delete those tables' rows and insert the imported rows (keep ids) → reset `timer_state` to `initialState` → reload stores. On any failure, change nothing and return an error string from `copy.ts`.
- The confirm step is a `Sheet` with title "replace everything?", body "this wipes what's on this phone and loads the file.", primary "replace", quiet link "cancel".

---

## 15. Notifications (`src/services/notifications.ts`)

Setup (in `_layout.tsx`):
- `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) })` (app open = no banners).
- `Notifications.setNotificationChannelAsync(NOTIF_CHANNEL, { name: 'timer', importance: Notifications.AndroidImportance.HIGH })`.

`syncNotifications(t, now)` runs after every store action:
1. `cancelAllScheduledNotificationsAsync()`.
2. If `t.leftAt !== null`: schedule one `nudge` line at `max(t.leftAt + NUDGE_AFTER_MS, now + 1000)`.
3. Else if focus and running: schedule `notif_rest` at `phaseEndAt(t)`, and `notif_back` at `phaseEndAt(t) + (nextRestIsLong ? longRestMin : restMin) * 60_000`.
4. Else if rest/long_rest and running: schedule `notif_back` at `phaseEndAt(t)`.

Each: `scheduleNotificationAsync({ content: { title: APP_NAME, body: line }, trigger: { type: SchedulableTriggerInputTypes.DATE, date: new Date(ms), channelId: NOTIF_CHANNEL } })`.

Permission: asked only on O4 (`requestPermissionsAsync`). If not granted, the timer screen shows the notif-off note.

Known limit: without the exact-alarm permission, Android may deliver these a little late when the phone is dozing. Measure it at the Phase 2 manual check. Don't add permissions to fix it unless Sravan says so.

---

## 16. Clio's lines

### 16.1 File format (`content/lines.en.json`)
```json
{ "version": 1, "lines": [
  { "id": "leave_1_001", "bank": "leave", "tier": 1, "focus": "short", "goal": "any",
    "text": "{minutes} minutes. that's not a study session, that's a commercial break.", "spicy": null }
] }
```
| Field | Values |
|---|---|
| `bank` | `leave`, `excuse`, `nudge`, `complete`, `rest`, `goal_progress`, `goal_win`, `goal_missed`, `idle_open`, `first_session`, `notif_rest`, `notif_back`, `stats_peek` |
| `tier` | 1–3 for `leave`; 0 for everything else (0 matches any tier) |
| `focus` | `short` (< 5 min focused), `mid` (5–20), `long` (> 20), `any` |
| `goal` | `exams`, `studies`, `biz`, `work`, `any` |
| `pct` | optional, default `any`. Share of the planned time done when the user left: `early` (< 25%), `mid` (25–74%), `late` (≥ 75%), `any` |
| `today` | optional, default `any`. Focus rounds completed today before this one: `none` (0), `few` (1–2), `many` (3+), `any` |
| `text` | lowercase, ≤ 140 chars, slots in `{}` |
| `spicy` | optional mild-swearing version, or null |

Slots: `{minutes}`, `{leaves_today}`, `{nth}`, `{goal_target}`, `{hours_left}`, `{days_left}`, `{percent}`, `{hours_done}`, `{best_hour}`.

### 16.2 Picker (`src/core/lines.ts`, pure)

```ts
pickLine(all: Line[], bank: Bank, ctx: LineCtx, bag: BagIO, rng = Math.random): string
// LineCtx = { tier?: 1|2|3; focusMin?: number; pct?: number /* 0-100 */; doneToday?: number; goals: GoalKind[]; language: 'clean'|'spicy'; slots: Record<string,string> }
```
1. Candidates = lines where `bank` matches, `tier === 0 || tier === ctx.tier`, `focus === 'any' || focus === bucket(ctx.focusMin)`, `(pct ?? 'any') === 'any' || pct === pctBucket(ctx.pct)`, `(today ?? 'any') === 'any' || today === todayBucket(ctx.doneToday)`, `goal === 'any' || ctx.goals.includes(goal)`. `pctBucket(p)`: p < 25 `early`, p < 75 `mid`, else `late`. `todayBucket(n)`: 0 `none`, 1–2 `few`, 3+ `many`. An undefined `ctx.pct` or `ctx.doneToday` matches only `any` lines.
2. Key = `${bank}|${tier ?? 0}|${bucket ?? 'any'}|${pctBucket ?? 'any'}|${todayBucket ?? 'any'}|${[...goals].sort().join(',') || 'none'}`.
3. Load bag. Drop ids no longer in candidates. If empty → refill with all candidate ids shuffled (Fisher-Yates with `rng`); if the first id equals `lastShown` and there are 2+ ids, swap it with the second.
4. Pop ids from the front until one has every slot it uses present in `ctx.slots`. Save bag with the popped id as `lastShown`.
5. Text = `ctx.language === 'spicy' && line.spicy ? line.spicy : line.text`, slots replaced.
6. If nothing works, return `''` (screens hide empty lines).

`src/services/lineService.ts` wraps it: loads the JSON once, reads goals and language from the stores, passes the DB bag functions.

### 16.3 Leave roasts (decision 5 Dec 2026)
- File: `content/leave-roasts.en.json` (50 lines; readable copy with the spicy versions in `docs/roasts-leave.md`; if they differ, the JSON wins). Same format as 16.1 plus the `pct` and `today` fields. Every line is `bank: "leave"`, `tier: 0`, `focus: "any"`, `goal: "any"`.
- 9 groups: `pct` early / mid / late × `today` none / few / many, 5 or 6 lines each. The only slot is `{minutes}`, and early lines never use it (an early leave can be 0 minutes). 24 lines have a `spicy` version.
- `lineService` loads `lines.en.json` and `leave-roasts.en.json`, **drops every `bank: "leave"` line from `lines.en.json`** (the starter ones) and joins the rest. So leave lines come only from the roasts file, and `tier` no longer picks them (the leaves-today count still shows in T5's chip).
- Tone rules for new roasts: lowercase, ≤ 140 chars, roast the effort and never the person, no name-calling, no looks. Swearing only in `spicy`, used inside the sentence as seasoning, never as an insult aimed at the user.
- Tests (Phase 2A.4a): bucket edges (24 early, 25 mid, 74 mid, 75 late; 0 none, 2 few, 3 many); a roast comes back only for its own group; lines without `pct`/`today` still match any context; bag keys differ per group; and a file check that the roasts file has 50 unique ids, 5+ lines in each of the 9 groups, lowercase text ≤ 140 chars, only the `{minutes}` slot, no slot in early lines, and matching slots between `text` and `spicy`.

---

## 17. Screens

All copy keys below are in `src/copy.ts` (section 18). Bottom padding under the primary button 44. One primary button per screen.

### Onboarding (TealScreen, light palette, `pad.onboarding` sides)
- **O1 `/onboarding/hello`**: Clio `neutral` 220, floating, centred, top 170. SpeechCard with tail 24 below Clio: `hello.title` / `hello.sub` (sub uses `bodyBold`, inkSoft). Primary `hello.cta` → `/onboarding/goals`.
- **O2 `/onboarding/goals`**: top row: IconButton back (on teal) + ProgressBar `onTeal` value 1/3, gap 12, height 56. SpeechChip `goals.chip` centred, margin 22. 2×2 grid of ChoiceCards (plain tone, gap 12) for the 4 kinds. Tap toggles; max 2 selected (a 3rd tap replaces the most recently selected non-win one); the first selected is the win goal. Primary `common.next`, disabled until 1 selected → `/onboarding/win`.
- **O3 `/onboarding/win`**: back + progress 2/3. Clio `neutral` 120. SpeechCard `win.title` / `win.sub`. Segmented `win.hours` | `win.exam` (default hours). Hours: Stepper (format `"{v} hours"`). Exam: a date row (Card, shows `d mmm` e.g. "12 dec", tap opens DateTimePicker) + Stepper (format `"{v} hours before then"`). Primary `common.next`: save goals via `replaceGoals` → `/onboarding/notify` (edit mode: → `/goals`).
- **O4 `/onboarding/notify`**: back + progress 3/3. Clio `flustered` 200, floating. SpeechCard `notify.title` / `notify.sub`. Primary `notify.allow` → request permission → set `onboarded` → `router.replace('/')`. QuietLink `notify.notNow` → same without asking.
- Edit mode: `/onboarding/goals?edit=1` and `/onboarding/win?edit=1` show the same screens with a close icon instead of back, no progress bar, and skip O4.

### Timer `/` (Screen, palette from theme)
Layout top to bottom: TopBar · (optional chip row: SpeechChip with `chipLine`, or the notif-off note) · BookStack (height `STACK_AREA_H`, margin-top 18) · TimerDigits (margin-top 18, centred) · phase label `T v="label" inkMuted` centred · ProgressBar (side margin 48, margin-top 12) · flex spacer · bottom controls (padding 0/24, bottom 44).

The screen runs `setInterval(() => store.tick(Date.now()), 1000)` while focused, and re-renders every second with `now = Date.now()`.

- **T1 idle**: books 0, Clio `neutral`. Digits = `phasePlannedS`. Label `timer.focusLabel` (round n of total). Progress 0. Bottom: primary `timer.start`. TopBar subject chip opens SubjectSheet; menu icon opens MenuSheet.
- **T2 focus running**: books = `booksAt`, plannedBooks = `ceil(phasePlannedS / 300)`, Clio `focused`. Digits = remaining. Progress = elapsed / planned. Bottom: RoundIconButton (Pause icon) centred, QuietLink `timer.giveUp` 12 below. Subject chip is not tappable while focusing.
- **T2 paused**: same, RoundIconButton shows Play icon, label `timer.paused` replaces the phase label.
- **T3 rest / long rest**: the BookStack sits on a panel: `teal100` face, 2px `teal200`, radius 18, margin 0/20, which fades in over 600ms when entering rest. Books = plannedBooks of the finished round (full stack: use `ceil(focusMin*60/300)`), Clio `excited` width 120 placed to the right of the stack, bottom on the shelf. SpeechChip under the panel with a `rest` line (picked once on entering rest, kept in component state). Digits = remaining. Label `timer.restLabel` / `timer.longRestLabel`. Bottom: QuietLink `timer.skipRest`.
- Notif-off note (when `!notifGranted`, shown in T1 only): InfoChip with BellOff icon, text `timer.notifOff`, plus QuietLink `timer.notifOn` → `Linking.openSettings()`.
- Excuse line: after `useExcuse`, a SpeechChip with the excuse line shows above the stack for 3s.
- Keep-awake: `useKeepAwake()` active while `phase = 'focus'` and `settings.keepAwake`.

### T4 `/done` (Screen)
Close nothing; content centred column, padding 24. BookStack with full stack (books = plannedBooks), Clio `excited` width 130. Headline `T v="h1"` `done.headline` (`{minutes} minutes.`). Body `T v="body" inkSoft` = `pending.line`. Row of two Cards (gap 12, flex 1 each): left `micro` "`done.today`" + `item` today duration; right `micro` `done.winGoal` + small ProgressBar (fill orange, `animate`) + `label` "`{done} of {target} hours`" (hide the right card if no win goal). Primary `done.ok` → `clearPending(goalJustWon ? 'goal-won' : undefined)`, `router.replace('/')`. QuietLink `done.skipRest` → `clearPending()`, `skipRest()`, `start(now)`, go `/`. QuietLink `done.doneForNow` → `clearPending()`, `skipRest()`, go `/`. If `showClionaLine`: `T v="small" inkMuted` `done.clionaLine` at the very bottom, tap → `Linking.openURL(CLIONA_URL)`.

### T5 `/left` (Screen)
BookStack `mode="toppled"` with `books = floor(minutes/5)` (min 1), Clio `unimpressed` 140. Headline `h1` `left.headline`. Line `bodyLg` ink = `pending.line` (fades in per section 9). InfoChip with Clock icon: `left.chip` (`left at {time} · {nth} time today`, time `h:mm`, nth = `1st/2nd/3rd/{n}th`). Primary `left.goAgain` → `clearPending()`, `start(now)`, `router.replace('/')`. If `excuseAvailable`: QuietLink `left.excuse` → `useExcuse(now)`, `router.replace('/')`, with `T v="small" inkMuted` `left.excuseNote` under it.

### Sheets
- **SubjectSheet**: title `subjects.title` (`section`). Wrap of SubjectChips (no chevron), selected one has a check icon. Last chip `subjects.new` (dashed 2px `teal200` border) → shows an inline TextInput (Card style, placeholder `subjects.placeholder`, max 24 chars) + QuietLink `subjects.add`. Primary `subjects.use` with the selected name → `setSubject`, close.
- **MenuSheet**: 4 rows, each 60 high: icon tile 44 (teal500 face, 3px teal700 edge, icon ink 22) + `item` label + ChevronRight. Rows: stats (BarChart3) → `/stats`, goals (Target) → `/goals`, settings (Settings) → `/settings`, talk to clio (MessageCircle, **orange** tile) → `Linking.openURL(CLIONA_URL)`.

### S1 `/stats`
BackHeader `stats.title`. ScrollView, padding 20, gap 14.
- Segmented `stats.week` | `stats.month` | `stats.all` (ranges: last 7 days, last 28 days, all).
- Card: `section` `stats.when` + Heatmap.
- Row of 2 Cards: `micro` `stats.longest` + `cardTitle` duration; `micro` `stats.total` + `cardTitle` duration.
- Card: `section` `stats.bySubject` + SubjectBars.
- Card: `section` `stats.shelf` + ShelfRow + `small inkMuted` `stats.stacksSoFar`.
- Bottom: a Clio peek: `ClioAnim neutral` width 84 inside an 84×40 `overflow: hidden` View (image offset top -6), centred, then a `body` line from `stats_peek` (slot `best_hour`). Hidden if there's no data.
- Empty range: one `body inkSoft` line `stats.empty` instead of the cards.

**Heatmap** (`src/core/stats.ts` + `src/ui/Heatmap.tsx`):
- `heatmap(sessions, fromMs, toMs): number[7][24]` minutes. For each session, its focus span is `[started_at, started_at + focused_s*1000]` (pauses ignored). Shift to local time with `tz_offset_min`, split across hour boundaries, add minutes to `[weekday][hour]`, weekday Mon = 0 (`(getUTCDay() + 6) % 7` on the shifted ms).
- Cells 10×10 radius 3, gap 2. Colour by `q = v / max`: `v = 0` → `line`; `q ≤ .25` → `teal100`; `≤ .5` → `teal200`; `≤ .75` → `teal300`; else `teal500`.
- Row labels `micro` mon…sun (width 28). Column labels `micro` at 0, 6, 12, 18 ("12a", "6a", "12p", "6p").
- `bestHour(map)` = hour with the most minutes summed over days, formatted "9 pm".
- `longest(sessions)` = max `focused_s`. `total(sessions)` = sum. `bySubject(sessions)` = sums per subject, desc, top 5.

### G1 `/goals`
BackHeader `goals.title`. Padding 20, gap 14.
- Win goal card (orange ChoiceCard style, full width, auto height, padding 18): `micro` `goals.winLabel`, `cardTitle` kind label, `body` target text (`goals.hoursTarget` or `goals.examTarget`), ProgressBar fill orange, `label` `goals.progress` + (exam) `goals.daysLeft`.
- Clio line row: `ClioAnim neutral` 24 + `label inkMuted` "clio", then `body` a `goal_progress` line (picked once per screen open).
- Second goal (if any): Card with `item` kind label + `small inkMuted` `goals.tracking`.
- Missed state: replace the Clio line with the `goal_missed` line; primary becomes `goals.setNext`.
- Won state (won_at set): show `goals.wonNote` under the bar; primary `goals.setNext`.
- Primary `goals.change` → `/onboarding/goals?edit=1`.

### G2 `/goal-won` (TealScreen)
Clio `excited` 236, floating. `T v="display"` white with textShadow `0 2px 0 rgba(0,50,60,.25)`: `won.title`. SpeechChip with a `goal_win` line (slot `goal_target`). SpeechCard (no tail) with 3 `item` rows: `won.hours`, `won.stacks`, `won.bestDay`. Primary `won.cta` (onTeal) → `clearPending()`, `/onboarding/goals?edit=1`.

### P1 `/settings`
BackHeader `settings.title`. ScrollView padding 20, gap 14. Each group: `micro inkMuted` group label, then a Card with rows (row height 56, 2px `line` divider between rows, label `item`, control right).
- timer: focus length Stepper 5–120 step 5 ("`{v} min`"); rest Stepper 1–30 step 1; long rest Stepper 5–60 step 5; long rest after Stepper 2–8 step 1 ("`{v} rounds`"). Changes apply to the next phase.
- clio: language Segmented clean | spicy; grace Segmented 5s | 8s | 15s.
- screen: keep screen awake Toggle; haptics Toggle; sounds Toggle; theme Segmented system | light | dark.
- your data: export row (Download icon) → `exportAll()`; import row (Upload icon) → confirm Sheet → `importAll()`; `small inkMuted` `settings.dataNote`.
- about: talk to clio row → `CLIONA_URL`; privacy row → `Linking.openURL(CLIONA_URL + '/timer-privacy')`; version row shows `Constants.expoConfig?.version` (expo-constants).

---

## 18. `src/copy.ts` (write exactly this)

```ts
export const copy = {
  common: { next: 'next', back: 'back' },
  goalKinds: { exams: 'ace exams', studies: 'better at studies', biz: 'build a biz', work: 'work' },
  hello: { title: 'Ohh so you wanna focus fr...', sub: "fine. i'll watch. quietly. mostly.", cta: 'ok' },
  goals: {
    chip: 'what are we doing this for? pick 1 or 2.',
    title: 'goals', winLabel: 'win goal', hoursTarget: '{h} hours', examTarget: '{h} hours before {date}',
    progress: '{done} of {target} hours', daysLeft: ' · {d} days left', tracking: 'tracking, no target',
    change: 'change goals', setNext: 'set the next one', wonNote: 'done. you won this one.',
  },
  win: { title: 'what counts as winning?', sub: 'pick one. you can change it later.', hours: 'hours', exam: 'exam date',
         hoursFmt: '{v} hours', examHoursFmt: '{v} hours before then' },
  notify: { title: "i need to ping you when time's up.", sub: "phone's locked, i can't exactly tap your shoulder.",
            allow: 'allow', notNow: 'not now' },
  timer: {
    start: 'start', giveUp: 'give up', skipRest: 'skip rest', paused: 'paused',
    focusLabel: 'focus · round {n} of {total}', restLabel: 'rest · then round {n}', longRestLabel: 'long rest · then round 1',
    today: '{dur} today', notifOff: "notifications are off. i can't ping you.", notifOn: 'turn on',
  },
  done: { headline: '{minutes} minutes.', today: 'today', winGoal: 'win goal', goalProgress: '{done} of {target} hours',
          ok: 'ok', skipRest: 'skip the rest', doneForNow: 'done for now', clionaLine: 'clio talks back in another app →' },
  left: { headline: '{minutes} minutes.', chip: 'left at {time} · {nth} time today', goAgain: 'go again',
          excuse: 'it was a call, i swear', excuseNote: 'works once per session' },
  subjects: { title: 'what are you on?', new: '+ new subject', placeholder: 'subject name', add: 'add', use: 'use {name}' },
  menu: { stats: 'stats', goals: 'goals', settings: 'settings', clio: 'talk to clio' },
  stats: { title: 'stats', week: 'week', month: 'month', all: 'all', when: 'when you actually focus',
           longest: 'longest stretch', total: 'focused', bySubject: 'by subject', shelf: 'the shelf',
           stacksSoFar: '{n} stacks so far', empty: "nothing yet. start a round and i'll fill this in." },
  won: { title: 'you did it.', hours: '{h}h focused',
         stacks: '{n} stacks', bestDay: 'best day: {day}, {dur}', cta: 'set the next one' },
  settings: {
    title: 'settings', timer: 'timer', focusLen: 'focus length', rest: 'rest', longRest: 'long rest',
    longAfter: 'long rest after', clio: 'clio', language: "clio's language", clean: 'clean', spicy: 'spicy',
    grace: 'grace before it counts', screen: 'screen', keepAwake: 'keep screen awake while focusing',
    haptics: 'vibration', sounds: 'sounds', theme: 'theme', system: 'system', light: 'light', dark: 'dark',
    data: 'your data', export: 'export', import: 'import',
    dataNote: 'everything stays on this phone. no account, no server.',
    about: 'about', clioRow: 'talk to clio', privacy: 'privacy', version: 'version',
    minFmt: '{v} min', roundsFmt: '{v} rounds',
    replaceTitle: 'replace everything?', replaceBody: "this wipes what's on this phone and loads the file.",
    replace: 'replace', cancel: 'cancel', importFailed: "that file didn't work. nothing changed.",
  },
  days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
  months: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
};
export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? String(v[k]) : `{${k}}`));
```

`src/core/format.ts`: `mmss(s)` → "25:00"; `dur(s)` → "40m" under 1 hour, "1h 05m" otherwise, "0m" for 0; `hour12(h)` → "9 pm", "12 am"; `clock(ms)` → "11:42" (12-hour, no am/pm); `ordinal(n)` → "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st"; `dmmm(dateStr)` → "12 dec"; `localDay(ms)` → "YYYY-MM-DD".

---

## 19. App config

`app.json` (merge into the generated one):
```json
{
  "expo": {
    "name": "cliocus",
    "slug": "cliocus",
    "scheme": "cliocus",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "automatic",
    "android": {
      "package": "cliocus.cliona.app",
      "allowBackup": true,
      "adaptiveIcon": { "backgroundColor": "#F5F1E8" }
    },
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-notifications",
      ["expo-build-properties", { "android": { "targetSdkVersion": 36, "compileSdkVersion": 36 } }],
      ["@react-native-community/datetimepicker"]
    ]
  }
}
```
Keep any other plugins the template already lists. `android.package` is `cliocus.cliona.app` (decided by Sravan, permanent once uploaded to Play). Do not change it.

`eas.json`:
```json
{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "development": { "developmentClient": true, "distribution": "internal", "android": { "buildType": "apk" } },
    "preview": { "distribution": "internal", "android": { "buildType": "apk" } },
    "production": { "android": { "buildType": "app-bundle" } }
  }
}
```

`package.json` scripts: `"start": "expo start --dev-client --tunnel"`, `"test": "jest --passWithNoTests"`, `"typecheck": "tsc --noEmit"`. Jest: `"jest": { "preset": "jest-expo" }`.

---

## 20. Don'ts

- No Rive, no Reanimated, no extra libraries.
- No inline colours, fonts or UI text.
- No drop shadows on paper screens. On teal, shadows only from `shadow.*` (never black or grey).
- No orange or teal text on paper. Button labels are always ink.
- No white text except `display` headings on brand teal.
- No more than one primary button per screen.
- Never roast during rest, pause, or a phone lock.
- Never redraw, tint or crop Clio (except the stats peek window). No mouth.
- No network calls except `Linking.openURL` to `CLIONA_URL`.
- Never mention Cliona anywhere except the two places in section 1.

---

## 21. Update · 1 Dec 2026 (read first)

### 21.1 Decided
- **Name:** Cliocus. **Platform:** Android first. `DESIGN.md` is now v2.1 and says so.
- **Design:** `DESIGN.md` v2.1 replaces v1. The old v1 is kept at `design/DESIGN-v1.md` for reference only.
- **Hands-free:** build phase after phase without waiting (see `PHASES.md`).

### 21.2 Clio on the timer: six mood Lotties
- All six files exist in `assets/lottie/`: `clio_neutral`, `clio_focused`, `clio_excited`, `clio_flustered`, `clio_unimpressed`, `clio_peek` (`.lottie`). PNGs for neutral, excited and flustered are in `assets/clio/`.
- Follow `DESIGN.md` §3 (moods, sizes, framing), §12.3 (ClioStage hover: every Lottie Clio hovers, never mount one outside ClioStage) and §13 (markers, playback rules, crossfades, fallbacks).
- This replaces section 7's PNG registry: every mood maps to its Lottie, with the PNG as the fallback. `peek` is new (S1 only). Moods without a PNG fall back to the nearest PNG (`focused`, `peek` → neutral; `unimpressed` → flustered).
- Before using a file, check its markers match `DESIGN.md` §13.3. If a marker is missing, use the closest segment (e.g. play the whole file as `loop`), log it, and add it to Waiting on Sravan.
- **Timer screens show the mood Clio without cosmetics.** Cosmetics never sit on the Lottie Clio.

### 21.3 Cosmetics (the clio-cosmetics kit)
- Cosmetics come from the shared kit `clio-cosmetics` (repo: `CLIONA_MAIN/Clio-Cosmetics/Clio-Cosmetics-Codebase`). Read that repo's `CLAUDE.md` section 9 for its API. Don't copy its code; install it.
- Install it from GitHub at its release tag if one exists; otherwise as a local path dependency to that folder. Log which.
- Where the kit's Clio shows (the dressed-up Clio, a still body that floats with a hover): the **wardrobe**, the **unlock reveal**, and the share card if added later. Its hover should feel like ClioStage's float tier.
- Wardrobe entry point: not in the mockup. Add it to the menu sheet (below stats / goals / settings), styled like the other rows, labelled `wardrobe`. Log it.
- The kit's screens keep the kit's own brand theme unless it clashes badly with Cliocus's paper/night palettes; if it does, pass Cliocus colours through the kit's theme options if it has them, or log it for Sravan.
- **Allowed exceptions to section 2 and section 20, for the kit only:** the kit's own dependencies (including Reanimated, which the kit uses) may be installed, and the art for Cliocus's own 24 items is bundled in the app. **Cliocus v1 is fully offline: no network calls, no Supabase, no sync, no account (decision 1 Dec 2026). Sync is v2.** Call `initCosmetics({ app: 'cliocus' })` with no `storageBaseUrl`. Adding the kit needs a new dev build; that's expected.
- **Cliocus-only catalog (decision 1 Dec 2026):** Cliocus ships `docs/cosmetics/catalog.cliocus.json`: **24 items** = 7 free base items (`app: "all"`, no unlock, owned from the start, Sea Bed equipped) + 17 Cliocus prizes (`app: "cliocus"`, each unlocked by one achievement). Chat items are not in Cliocus: don't bundle them, don't show them in the wardrobe. If the kit can only read its own `catalog.json`, build with that catalog filtered to `app` in (`all`, `cliocus`) and log how. IDs, unlock keys and art measurements are never edited by hand. **The art for these 24 items is already in the repo** at `assets/cosmetics/art/<slot>/<file>` (same layout as the kit's `art/`; each file's SHA-256 was checked against the catalog). It is the only cosmetics art Cliocus ships. There are no back layers: `back_file` is null for all 24.

### 21.4 Achievements and streaks
- Source: the Cliona project doc `Cliocus-Gamification.md` (copied to `docs/Cliocus-Gamification.md`). 17 achievements, each awarding one cosmetic, reported to the kit with `reportAchievement(key, { title, description })`. Keys are `cliocus_<rule>` exactly as in the `unlock` fields of `docs/cosmetics/catalog.cliocus.json`. `docs/cosmetics/achievements.cliocus.json` lists each key with its title, trigger, description and prize.
- **Cliocus decides when an achievement is earned** (from its own sessions data); the kit decides the prize.
- **Daily goal (new):** minutes of focus per day. Default 50 min (two 25-min rounds); options 25 / 50 / 75 / 100 / 150 min. Onboarding stays as designed (no new step); the default applies until the user changes it on G1 (goals) or P1 (settings). Hitting it counts the day.
- **Streak:** consecutive local days on which the daily goal was hit. "Today" uses the phone's local midnight.
- **Streak freeze (use the doc's proposed rule):** 1 freeze earned per completed 7-day streak, hold at most 2, never bought, used automatically on a missed day.
- **Open numbers, decided for now:** *Rest in Pieces* fires when a streak of 8+ days breaks, once ever. "Abandoned session" = a round that failed after the grace period, or "give up". Minutes and sessions count only completed focus (a failed round's minutes still count toward total hours, as in `DESIGN.md` §1.1). Log these; Sravan can change them.
- **Tone:** `DESIGN.md` says no streak threats or guilt. So: show the streak quietly (a small count on T1 and in S1), never in notifications, never a "you'll lose your streak" warning. Fail achievements are one-time jokes, shown only through the kit's reveal. Clio still roasts the behaviour, never the person.
- Where the streak shows and how: not in the mockup. Design it in the style of the existing chips and stats rows; log it; add to the Review list.
- Store every streak day, freeze use and achievement as its own record (events, not totals), so it can sync later. Follow the kit's record rules.

### 21.5 Sounds (decision 5 Dec 2026)
- Two short sounds, supplied by Sravan, already in the repo: `assets/sounds/pop.wav` (0.56 s, 96 kHz, 24-bit stereo) and `assets/sounds/ching.wav` (2.37 s, 48 kHz, 24-bit stereo). If either fails to load or sounds distorted on the phone, convert it to 16-bit 44.1 kHz WAV, keep the file name, and log it. Package: `expo-audio` (`npx expo install expo-audio`; needs a new dev build). This overrides `DESIGN.md` section 14's old "no sounds" line, which is updated to match.
- **Where they play. Nothing else makes a sound.**

| Moment | Sound |
|---|---|
| O1 (hello) appears for the first time | `pop`, once ever |
| Start pressed (T1 to focus) | `ching` |
| A new book is earned while T2 is on screen | `pop`, as the book's slide-in starts |
| A focus round completes while the app is open (T4 appears) | `ching` |

- **Live only.** Play the book `pop` and the round-end `ching` only when the app is in the foreground and sees it happen in the 1-second tick. Never from `hydrate` or `handleReturn`: if books were earned or the round ended while the phone was locked or the app was away, no sound plays on return (the notification already did its job). If several books land at once, play one `pop`.
- `src/services/sound.ts` exports `pop()` and `ching()`. It loads both files once at app start and replays by seeking to 0. Both are no-ops when `settings.sounds` is false.
- **Never take over the user's music.** Set the audio mode once at start to mix with other audio (no pausing or ducking) and no background playback. Use the type definitions in `node_modules` for the exact option names (rule 6).
- Setting: `sounds` Toggle in P1's screen group, default on, label `sounds`. No volume control; Sravan masters the files.
- Not in scope: a custom notification sound (Android can't change a notification channel's sound after it is created, so that needs a new channel id). Notifications keep the system default sound.
