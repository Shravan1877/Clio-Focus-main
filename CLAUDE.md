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
    - **STRICT (Sravan, 5 Dec 2026): how the UI looks follows the `design/` folder exactly** (`design/Focus Timer Mobile UI.dc.html` with `design/support.js`). Copy its layout, spacing, sizes, colours, font sizes, weights, line heights, letter spacing, radii, borders and component looks as they are. No tweaks of your own, not even "safety" ones (e.g. taller line heights against Android clipping). On how the UI looks, the mockup outranks every other doc, including section 21 and `DESIGN.md`; where a section of this file or `src/theme.ts` differs, the mockup wins and that section is corrected to match. If a mockup value really breaks on the phone, don't change it silently: log it and add it to Waiting on Sravan. (`design/DESIGN-v1.md` and `design/archive/` are history, not references.)
    - `DESIGN.md`: the written design spec.
    - `design/Focus Timer Mobile UI.dc.html` (with `design/support.js`): the mockup of every screen. Before building or changing a screen, read that screen's markup and CSS in this file, plus anything it imports (e.g. `support.js`). Read the source; don't render it or take screenshots.
    - Order of authority (except how the UI looks, where the mockup comes first, see the strict rule above): section 21 of this file first, then `DESIGN.md` v2.1, then the rest of this file, then the mockup. `DESIGN.md` v2.1 is newer than sections 1–20 (they were written from v1): where they disagree on looks, motion, Clio, copy or session rules, follow `DESIGN.md` and update the section here to match (phase 2A does this once).
    - Anything none of them covers: decide in the spirit of `DESIGN.md`, log it, keep going (rule 7).
    - Already decided (don't ask about these):
      - Platform: Android first. DESIGN.md's "iOS-first" and its 390 × 844 artboard are only the mockup's frame. Build for Android screen sizes (section 1).
      - App name: Cliocus. Wherever DESIGN.md or the mockup says `{app}`, use `APP_NAME` from `src/config.ts`.
      - O1 headline: "Ohh so you wanna focus fr..." (`copy.hello.title`), keeping that exact casing. It is the signed-off exception to the all-lowercase rule.
    - Clio images come from `assets/clio/` and `assets/lottie/` only, never from `design/`.

---

## 1. What the app is

A free focus timer for students, in the voice of Clio (the mascot from Cliona). Clio is a coworker at the next desk, not a pet: no feeding, care meters, streak threats or guilt. While the user focuses, Clio stacks books: book 1 lands on start, then one every 5 minutes. If the user leaves the app mid-focus, the stack falls over and Clio says something dry. Finished stacks go on the shelf in Stats.

Fixed rules:
- Free. No ads, no premium, no in-app purchases, no billing code.
- No account, no server, no analytics, no crash reporting that sends data. Everything stays on the phone.
- No AI calls. Every Clio line is pre-written in `content/lines.en.json`, `content/leave-roasts.en.json` or `src/copy.ts`.
- Cliona is mentioned in exactly two places: the "talk to clio" menu row, and T4's note (first round-done screen of the day only).
- Android first. iOS must not be blocked, but iOS-specific work is not in scope.

### 1.1 Session rules (DESIGN.md §1.1)

| Rule | Value |
|---|---|
| Focus length | 25 min default · options 15 / 20 / 25 / 30 / 45 / 50 / 60 (`FOCUS_OPTIONS`) |
| Books | `ceil(focus ÷ 5)` per round. Book 1 lands on **start**, then one every 5 min (25 min → books at 0, 5, 10, 15, 20). |
| Rest | 5 min · long rest 15 min after every 4th round. Options in `src/config.ts`, set in P1. |
| Rest start | Automatic when focus ends, whether the app is open or not. |
| Next focus | Never automatic. Always a tap on "start". |
| Leaving | Switching to another app counts. **Locking the phone does not.** Moving between screens inside the app does not. |
| Grace | 8 s default (5 / 8 / 15 / 30). Back within grace → nothing happens. |
| After grace | The round fails (outcome `left`). The stack falls when the user comes back (T5). Minutes already focused still count toward today and goals; the round doesn't count as a stack. |
| Give up | Confirm sheet, then the round fails (outcome `cancelled`) and T5 shows its gave-up variant. Minutes count the same way. Not a leave. |
| "it was a call, i swear" | **Once per session** (not per round). Restores the stack and resumes the round at the time it stopped. Never offered after give up. |
| Pause | Allowed, no limit. Leaving while paused doesn't fail the round. |
| Session | Ends on "done for now", or 2 h after the last round (`SESSION_GAP_MS`). Round count and the "it was a call" pass reset. |
| Win goal | One per user: total hours, or hours before a date. Other picked goals are tracked without a target. |

---

## 2. Stack and packages

| Part | Choice |
|---|---|
| Framework | Expo (latest SDK), React Native, TypeScript strict |
| Routing | expo-router (file-based, in `app/`) |
| State | zustand |
| Database | expo-sqlite (async API: `openDatabaseAsync`, `execAsync`, `runAsync`, `getFirstAsync`, `getAllAsync`) |
| Notifications | expo-notifications (local only) |
| Animation (Clio) | lottie-react-native, playing the Lottie JSON copies of the `.lottie` files, inside `ClioStage` (section 7) |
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
│  ├─ left.tsx               T5 you left (and its gave-up variant)
│  ├─ stats.tsx              S1
│  ├─ goals.tsx              G1
│  ├─ goal-won.tsx           G2
│  ├─ settings.tsx           P1
│  └─ onboarding/
│     ├─ hello.tsx           O1
│     ├─ goals.tsx           O2 (also the goal editor's step 1)
│     ├─ win.tsx             O3 (also the goal editor's step 2)
│     └─ notify.tsx          O4
├─ assets/
│  ├─ clio/clio_neutral.png  clio_flustered.png  clio_excited.png
│  ├─ lottie/clio_<mood>.lottie        the six masters (Sravan)
│  ├─ lottie/json/clio_<mood>.json     the same animations as plain Lottie JSON; this is what the app plays
│  └─ sounds/pop.wav  ching.wav
├─ content/lines.en.json  leave-roasts.en.json
├─ modules/screen-state/     local Expo module (Kotlin)
└─ src/
   ├─ config.ts  theme.ts  copy.ts
   ├─ core/                  pure logic, no React Native imports, fully unit-tested
   │  ├─ engine.ts  books.ts  leave.ts  lines.ts  stats.ts  goals.ts  format.ts  types.ts  debugTime.ts
   │  └─ __tests__/engine.test.ts  books.test.ts  lines.test.ts  roasts.test.ts  stats.test.ts  goals.test.ts  format.test.ts
   ├─ db/
   │  ├─ db.ts  migrations.ts
   │  └─ sessions.ts  leaves.ts  goals.ts  subjects.ts  settings.ts  bags.ts  timerState.ts  backup.ts
   ├─ store/timer.ts  store/settings.ts  store/__tests__/timer.test.ts
   ├─ services/notifications.ts  services/appState.ts  services/haptics.ts  services/sound.ts  services/lineService.ts
   ├─ clio/
   │  ├─ registry.ts  segments.ts (pure)  ClioStage.tsx  ClioAnim.tsx  ClioStill.tsx  useReduceMotion.ts
   │  └─ __tests__/segments.test.ts
   └─ ui/
      ├─ T.tsx  icons.tsx  useClock.ts  AppTopBar.tsx  ClioOnShelf.tsx (Phase 2 only)
      ├─ Screen.tsx  TealScreen.tsx  Button.tsx  QuietLink.tsx  IconButton.tsx  RoundIconButton.tsx
      ├─ Card.tsx  ChoiceCard.tsx  CheckBadge.tsx  IconTile.tsx  InfoChip.tsx  SpeechChip.tsx  SpeechCard.tsx  SubjectChip.tsx
      ├─ ProgressBar.tsx  Segmented.tsx  Field.tsx  Stepper.tsx  SelectRow.tsx  Toggle.tsx  Sheet.tsx  BackHeader.tsx
      ├─ TimerDigits.tsx  TopBar.tsx  BookStack.tsx  MiniStack.tsx  Heatmap.tsx  SubjectBars.tsx  ShelfRow.tsx
      └─ sheets/SubjectSheet.tsx  sheets/MenuSheet.tsx  sheets/GiveUpSheet.tsx
```

---

## 4. `src/config.ts` (write exactly this)

```ts
export const APP_NAME = 'cliocus';               // decided. Play listing title: "Cliocus: Focus Timer"
export const CLIONA_URL = 'https://cliona.app';  // placeholder, Sravan sets this
export const BOOK_MINUTES = 5;                   // book 1 lands on start, then one every 5 focused minutes
export const LOCK_WINDOW_MS = 1500;              // screen-off within this of backgrounding = lock
export const LEAVE_CHECK_DELAY_MS = 1000;        // wait before classifying a background event
export const IDLE_OPEN_HOURS = 48;               // app opened after this long = idle_open line
export const SESSION_GAP_MS = 2 * 3_600_000;     // a session ends 2 h after its last round
export const NOTIF_CHANNEL = 'timer';
export const EXPORT_PREFIX = `${APP_NAME}-export-`; // + YYYY-MM-DD + .json

// P1 pull-down options (DESIGN §1.1). Defaults live in src/db/settings.ts.
export const FOCUS_OPTIONS = [15, 20, 25, 30, 45, 50, 60];
export const REST_OPTIONS = [3, 5, 10, 15];
export const LONG_REST_OPTIONS = [10, 15, 20, 30];
export const LONG_AFTER_OPTIONS = [2, 3, 4, 5, 6];
export const GRACE_OPTIONS = [5, 8, 15, 30];

export const SUBJECT_MAX = 12;                   // subjects, including "general"
export const SUBJECT_NAME_MAX = 20;
export const EXAM_DEFAULT_DAYS = 30;             // O3 date field default: today + 30

// Stack and shelf (DESIGN §7.1, §10.22, §12.6)
export const STACK_AREA = { small: 240, normal: 300, large: 340 }; // by screen height, see stackAreaFor()
export const STACK_AREA_DONE = 268;              // T4
export const STACK_AREA_LEFT = 262;              // T5
export const SHELF_W = { timer: 260, rest: 290, left: 330 };
export const BOOK_H = 26;
export const MIN_BOOK_H = 13;
export const FULL_BOOKS = 6;                     // books at full height; above this they compress
export const STACK_BUDGET_H = 156;               // FULL_BOOKS × BOOK_H
export const BOOK_W = { min: 142, max: 176, step: 2, minDiff: 8 };
export const BOOK_OFFSET_MAX = 8;
export const MAX_FALLEN = 6;
export const HOP_AIR_FALLBACK_MS = 300;          // only when a file has no hop_air marker
```

---

## 5. `src/theme.ts` (write exactly this)

```ts
import { useColorScheme } from 'react-native';
import { useSettings } from './store/settings';

// Semantic tokens, DESIGN.md §5.1 (paper) and night. Brand teal screens always use `light`.
export const light = {
  bg: '#F5F1E8', surface: '#FFFFFF', line: '#E5DFD0', lineStrong: '#D6CEBC',
  ink: '#2B2622', inkSoft: '#5C554B', inkMuted: '#766E62', iconMuted: '#9A9284', linkUnderline: '#C9C1B0',
  scrim: 'rgba(43,38,34,0.45)', contactShadow: 'rgba(43,38,34,0.14)',
  bookFace: '#DCEDE9', bookBorder: '#A8D2CA', bookEdge: '#8DBFB5',
  tint: '#FDE6CF', tintBorder: '#F6C79C', tintEdge: '#EFAE73',
  heat0: '#E5DFD0', heat1: '#DCEDE9', heat2: '#A8D2CA', heat3: '#8DBFB5', heat4: '#39AAAA',
  // accents (§5.2), the same in every theme
  orange500: '#F5821F', orange700: '#C9650F', teal500: '#39AAAA', teal700: '#2B8888', onAccent: '#2B2622',
};
export const dark: typeof light = {
  bg: '#121722', surface: '#1A2030', line: '#2A3244', lineStrong: '#3A4458',
  ink: '#EDE9E0', inkSoft: '#BFC3CC', inkMuted: '#9AA0AD', iconMuted: '#6F7686', linkUnderline: '#2E3648',
  scrim: 'rgba(0,0,0,0.55)', contactShadow: 'rgba(0,0,0,0.40)',
  bookFace: '#1D3333', bookBorder: '#2C5050', bookEdge: '#3A6666',
  tint: '#2E2318', tintBorder: '#4A3420', tintEdge: '#6A4A28',
  heat0: '#2A3244', heat1: '#1D3333', heat2: '#2C5050', heat3: '#3A6666', heat4: '#39AAAA',
  orange500: '#F5821F', orange700: '#C9650F', teal500: '#39AAAA', teal700: '#2B8888', onAccent: '#2B2622',
};
export type Palette = typeof light;
export type ColorKey = keyof Palette;

// Brand teal (§5.3), fixed in every theme.
export const brand = {
  tealBg: '#02919C', tealGlow: '#029DA9', glowMid: 'rgba(2,157,169,0.6)', track: 'rgba(0,50,60,0.28)',
  oval: 'rgba(0,50,60,0.30)', textShadow: 'rgba(0,50,60,0.25)',
  decoFill: 'rgba(255,255,255,0.13)', decoRing: 'rgba(255,255,255,0.22)', decoLine: 'rgba(255,255,255,0.32)',
  white: '#FFFFFF', highlight: 'rgba(255,255,255,0.28)',
};

// Teal-only elevation (§8.1). Paper and night have no UI shadows.
export const shadow = {
  card: '0 8px 24px rgba(0,50,60,0.22)',
  button: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 10px 20px rgba(0,50,60,0.28)',
  focus: '0 0 0 3px rgba(255,255,255,0.6), 0 12px 32px rgba(0,50,60,0.28)',
  wipe: '0 -8px 24px rgba(0,50,60,0.22)',
  clioDrop: 'drop-shadow(0px 14px 28px rgba(0,50,60,0.30))', // Clio canvas on teal (float tier)
};

export const radius = { mini: 3, book: 6, segment: 10, chip: 12, tile: 14, speech: 16, lg: 18, notif: 22, full: 9999 };
export const border = 2;                                  // every border is 2
export const edge = { card: 5, button: 4, small: 3 };     // darker bottom edges (§7.6)
// 4-pt base plus half steps (§7.3). Use as space[12].
export const space = { 4: 4, 6: 6, 8: 8, 10: 10, 12: 12, 14: 14, 16: 16, 18: 18, 20: 20, 22: 22, 24: 24, 28: 28 } as const;
export const pad = { screen: 20, onboarding: 24, sheet: 24, sheetTop: 10, ctaBottom: 44, ctaBottomNote: 30 };

export const font = {
  w500: 'Nunito_500Medium', w600: 'Nunito_600SemiBold', w700: 'Nunito_700Bold',
  w800: 'Nunito_800ExtraBold', w900: 'Nunito_900Black',
};

// variant: [fontFamily, size, lineHeight, letterSpacing], copied from the mockup (design/, CLAUDE.md rule 10).
// lineHeight null = the mockup sets none (CSS "normal") → the font's own line height.
export const type = {
  timer:      [font.w900, 84, 84, 0],      // 84 / 1, tabular: each digit in a fixed cell
  hero:       [font.w900, 64, 67.2, 0],    // 64 / 1.05
  display:    [font.w900, 36, 39.6, 0],    // 36 / 1.1
  h1:         [font.w900, 30, 33, 0],      // 30 / 1.1
  h1card:     [font.w900, 26, 29.9, 0],    // 26 / 1.15
  stat:       [font.w900, 24, 27.6, 0],    // 24 / 1.15
  cardTitle:  [font.w900, 21, 23.1, 0],    // 21 / 1.1
  sheetTitle: [font.w900, 20, null, 0],
  button:     [font.w900, 19, null, 0.38], // tracking .02em
  choice:     [font.w900, 18, 20.7, 0],    // 18 / 1.15
  header:     [font.w900, 18, null, 0],
  onbSub:     [font.w700, 19, 26.6, 0],    // 19 / 1.4
  clioLine:   [font.w600, 18, 26.1, 0],    // 18 / 1.45
  clioReply:  [font.w500, 16.5, 26.4, 0],  // 16.5 / 1.6
  speech:     [font.w700, 16, null, 0],
  body:       [font.w600, 16, 23.2, 0],    // 16 / 1.45
  value:      [font.w800, 20, null, 0],    // input and stepper values (tabular)
  row:        [font.w800, 16, null, 0],
  rowValue:   [font.w700, 15, null, 0],    // settings values
  link:       [font.w800, 15, null, 0],
  chip:       [font.w800, 14, null, 0],    // subject chip, T5 "left at" chip
  label:      [font.w800, 13, null, 0],
  note:       [font.w600, 12, null, 0],
  micro:      [font.w800, 11, null, 0],
} as const;
export type TypeVariant = keyof typeof type;

// Motion tokens (§12.2). Pass the bezier arrays to Easing.bezier(...).
export const motion = {
  fast: 160, base: 240, medium: 420, slow: 600, slower: 700,
  easeOut: [0.2, 0.8, 0.2, 1], easeIn: [0.5, 0, 0.9, 0.4], easeInOut: [0.45, 0, 0.25, 1],
  springPop: { stiffness: 420, damping: 28, mass: 1 },
  springLand: { stiffness: 260, damping: 24, mass: 1 },
  springSheet: { stiffness: 300, damping: 35, mass: 1 },
} as const;

// ClioStage hover tiers (§12.3.2): rise in dp, period in ms, tilt in degrees.
export const hover = {
  float:   { rise: 10, period: 3200, tilt: 1.5 },
  ambient: { rise: 3, period: 4000, tilt: 0 },
  focus:   { rise: 2, period: 5000, tilt: 0 },
} as const;
export type HoverTier = keyof typeof hover;

// Clio canvas widths (§3.4)
export const clioSize = {
  reply: 24, peek: 84, o3: 120, focus: 120, timer: 130, left: 170, o1: 220, o4: 240, won: 260,
} as const;

export type ThemeSetting = 'system' | 'light' | 'dark';

// Reads the `theme` setting from the settings store (an explicit `theme` overrides it).
export function usePalette(override?: ThemeSetting): Palette {
  const setting = useSettings((s) => s.settings.theme);
  const theme = override ?? setting;
  const scheme = useColorScheme();
  return theme === 'dark' || (theme === 'system' && scheme === 'dark') ? dark : light;
}
```

Android ignores `fontWeight` on custom fonts, so weight is always chosen by `fontFamily`. Never set `fontWeight`. Sizes, line heights and tracking are the mockup's (rule 10); where the mockup sets no line height, the token's is `null` and `T` leaves it to the font (CSS "normal"). `chip` (14/800) is the mockup's subject chip and T5 chip text. Dynamic Type: text scales with the system font size except `timer`, `hero` and `display` (`allowFontScaling={false}`); at large sizes screens scroll and buttons grow taller.

`usePalette(override?)` (in `src/theme.ts`, reads the settings store): returns `dark` if the `theme` setting is `dark`, or `system` and `useColorScheme()` is `dark`; otherwise `light`. Brand teal screens (onboarding, goal editor, G2) ignore it and always use `light` + `brand`. Status bar: dark content on teal and paper, light on night.

---

## 6. UI components (`src/ui/`)

All sizes are dp. Every border is 2 (`border`). "Edge" = a darker `borderBottomWidth` (5 cards, 4 buttons, 3 small things; `edge`). Paper and night have **no** drop shadows; on brand teal, shadows come only from `shadow.*`. Brand teal screens use the paper (`light`) value of every token. Text is always the ink family; on `orange500` / `teal500` it is `onAccent`, never white.

| Component | Spec (DESIGN.md §10) |
|---|---|
| `T` | `<T v="body" color="ink">`. Applies `type[v]`. `color` is a palette key, default `ink`. Props `center`, `numberOfLines`, `fixed` (always `light`, for brand teal), `white` (display on teal), `style`. `timer`, `hero`, `display` don't scale with the font size. |
| `Screen` | Full-screen `View`, `bg`, top inset = safe area top. Status bar: dark content on paper, light on night (§4.3). Children in a column. A theme change while open crossfades colours over 300 ms; Clio, books and the timer don't move. |
| `TealScreen` | `brand.tealBg` always (no light or dark). Owns the bubble layer (DESIGN §12.4): home positions per screen from §12.4.2 (prop `bubbles: 'o1' \| 'o2' \| 'o3' \| 'o4' \| 'g2'`; the goal editor reuses o2 / o3), seeded drift loop §12.4.3, entrances and glides §12.4.4, exclusion §12.4.5, y scaled by `screenHeight ÷ 844` §12.4.6. Bubble: circle ⌀14–34 including the ring, `decoFill` + 2 `decoRing`. Decoration has `pointerEvents="none"`, is hidden from accessibility and sits below all content. Glow, oval and motion lines belong to `ClioStage`, not here. Status bar dark content. |
| `Button` | Primary only. Props `label`, `onPress`, `onTeal?`, `disabled?`. h60, radius 18, full width. Face `orange500`, 4 `orange700` edge, a 2 `brand.highlight` line along the top inside edge. Label `T v="button"` `onAccent`. Pressed: edge 0, height 56, marginTop 4 (60 ms down, 140 ms up). `onTeal`: `boxShadow: shadow.button`. Disabled: face `line`, edge `lineStrong`, label `inkMuted`, no highlight; on teal the normal button at 55% opacity, no shadow. Max one per screen; **none while the timer runs** (T2, T3). |
| `QuietLink` | `T v="link"`, ink. Underline: a 2 `linkUnderline` line right under the text box, text width; pressed → `ink`. Takes only its text's height (mockup spacing); `hitSlop` makes the hit area ≥ 44 tall. |
| `IconButton` | 40×40 (44 hit), radius 14, 2 `line`, `surface` face (on teal: `light.bg` + `shadow.card`). Lucide icon 20, stroke 2.4, `ink`. Pressed: scale .94, 80 ms. |
| `RoundIconButton` | 52 circle, `surface`, 2 `line`, 4 `line` edge. Pause / play 22, stroke 2.8. Pressed: edge collapse. |
| `Card` (info card) | `surface`, 2 `line`, 4 `line` edge, radius 18, padding 14/16 (12/16 with `compact`), gap 4 (prop `gap`; T4's goal card 8). Label `T v="label" inkMuted`, value `T v="stat"`. |
| `IconTile` | 44×44, radius 14, `teal500` face + 3 `teal700` edge; `tone="orange"` → `orange500` / `orange700` (Clio things and selected choice cards only). Icon 22, `onAccent`. |
| `CheckBadge` | 26 circle, `orange500`, 3 `orange700` edge, Check 14 at stroke 3.4, `onAccent`. |
| `ChoiceCard` | O2. Props `title`, `icon`, `selected`, `onPress`, `shake` (a counter). h120, radius 18, padding 14/16; IconTile top-left, title bottom-left `T v="choice"`. Default: `bg` face, 2 `line`, 5 `line` edge, teal tile. Selected: `tint`, 2 `tintBorder`, 5 `tintEdge`, orange tile, CheckBadge top-right 12 inset. Pressed: edge collapses, moves down 5. On teal every state adds `shadow.card`. Select: colours and tile crossfade 160 ms, badge `springPop` from .6 with a fade. Refusal shake: x 0 → −4 → 4 → −3 → 3 → 0 over 240 ms. |
| `InfoChip` | h34, radius 12, `surface`, 2 `line`, padding 0/12, gap 8. Optional 16 icon (stroke 2.4) or 8 dot (prop `dot`: palette key). Text `T v="label"` (top-bar today chip) or `v="chip"` (T5, 14). |
| `SpeechChip` | Face `surface` on paper/night (prop `face`; T3's rest panel uses `bg`, as in the mockup); on teal `light.bg` + `shadow.card`. 2 `line`, radius 16, padding 9/16, `T v="speech"`, max width = screen − 48. |
| `SpeechCard` | Teal only. `light.bg`, 2 `line`, radius 18, padding 18/22, `shadow.card`, centred text. Props `title` (`h1card`), `sub` (`onbSub` inkSoft on O1, `body` inkSoft elsewhere), `tail?`: a 16 square, same fill, bordered on its two outer sides, rotated 45°, centred on the top edge at top −10, pointing at Clio. |
| `SubjectChip` | Two looks. **Top bar**: h34, radius 12, `bookFace`, 2 `bookBorder`, padding 0/8/0/12, gap 4, `T v="chip"` + chevron 16 (stroke 2.6). **Sheet** (`variant="sheet"`): h44, radius 12, padding 0/14, `T v="link"`; default `bookFace` / 2 `bookBorder` / 3 `bookEdge`; selected `teal500` / 2 `teal700` / 3 `teal700` with Check 16 + label in `onAccent`; new: transparent, 2 dashed `lineStrong`, `subjects.new` in `inkSoft`. |
| `ProgressBar` | h12, radius 6. Props `value` 0–1, `variant: 'teal' \| 'orange' \| 'onboarding'`, `animate?`. teal: track `line`, fill `teal500` + 3 inner bottom `teal700`. orange: track `line`, fill `orange500` + 3 `orange700`. onboarding: track `brand.track`, fill `light.bg` + 3 `light.line`. `animate`: old → new, 700 ms `easeOut` (onboarding 420). The timer bar is linear, set every second, 250 wide. |
| `Segmented` | 2 `line`, radius 14, padding 4 (3 `compact`), gap 4; fill `surface` (`light.bg` inside teal cards). Segment h40 (36 on S1, 30 compact). Selected: `bookFace`, 2 `bookBorder`, 3 `bookEdge`, radius 10, `T v="label"` ink. Unselected: no fill, `inkSoft`. The selected pill slides, 240 ms `easeOut`. |
| `Field` | O3 date field. `surface`, 2 `line`, radius 18, h60, padding 0/20. Leading Calendar 20 `iconMuted`, value `T v="value"` ink, trailing `T v="label" inkMuted`. Tap opens the Android date picker. Focused: border `teal500`. |
| `Stepper` | Field shell with padding 0/8: 40 IconButtons (minus, plus) at either side, value `T v="value"` (tabular) + unit `T v="body" inkSoft`. Props `value, min, max, step, unit`. Hours step 5, range 5–500. Long press repeats. |
| `SelectRow` | Settings value row: label `T v="link"`, value `T v="rowValue" inkSoft`, ChevronDown 18 `iconMuted`. Tap opens a pull-down list of options (a `Sheet` with one row per option, the current one checked). |
| `Toggle` | 52×32, radius 16. On: `teal500` track, 3 `teal700` edge, 24 knob `bg` on the right. Off: `line` track, 3 `lineStrong` edge, knob left. Knob and track 200 ms `easeOut`. |
| `Sheet` | RN `Modal` transparent. Scrim `scrim` fades in 200 ms; panel in with `springSheet` from below; out 220 ms `easeIn`; drag follows the finger, dismiss past 30% of its height or 800 dp/s; tap the scrim closes. Panel `bg`, top radius 18, 2 `line` top border, padding 10/24/44. Grab handle 40×5, radius 3, `lineStrong`. No shadow. |
| `BackHeader` | h64, padding 0/20, 2 `line` bottom border. Back chevron 22 (44 hit) + `T v="header"`. |
| `TimerDigits` | `mm:ss` with `T v="timer"`. Every digit sits in a fixed cell the width of "0" (measured once), the colon in a fixed cell, so digits never shift. Digits never animate. |
| `TopBar` | h56, padding 0/20, three columns (`1fr auto 1fr`). Left: IconButton with the mockup's menu icon (two long lines and a short one; `ui/icons.tsx`) → MenuSheet. Centre: SubjectChip → SubjectSheet (in every phase). Right: InfoChip with an 8 `teal500` dot + `timer.today`; at zero `timer.todayZero` with a `lineStrong` dot; tap → `/stats`. |
| `BookStack` | Section 9. |
| `MiniStack` | S1 shelf column: mini books h10, radius 3, widths 34–44, same colours as books, 1 per completed round. |
| `Heatmap` | Section 17 (S1). |
| `SubjectBars` | Row: name and value (`T v="link"`), bar 6 below (h10, radius 5, track `line`, fill `teal500`, width relative to the top subject). Top 3 subjects + an `stats.others` row if there are more. Grow from 0 on first appear (600 ms `easeOut`, 60 ms stagger); range change 420 ms. |
| `ShelfRow` | Horizontal ScrollView that bleeds off the right edge. One column per day (48 wide, gap 16): MiniStack → 48×2 `line` shelf → day `T v="micro"`. Oldest left; opens scrolled so today is at the right edge. Columns fade up, 30 ms stagger. |

Press feedback everywhere is the edge collapse (or scale .94 on icon buttons). Rows flash `line` for 120 ms. No ripple, no opacity flash. Numbers that change crossfade 200 ms; no rolling counters. Text that enters fades and rises 12, 240 ms `easeOut`.

---

## 7. Clio (`src/clio/`)

Moods (closed list, DESIGN §13.2): `neutral`, `focused`, `excited`, `flustered`, `unimpressed`, `peek`. Hard rules: never tint, crop (except the S1 peek window), stretch, outline or redraw Clio. Clio has no mouth. Clio's colours never change with theme.

**Files.** The six `assets/lottie/clio_<mood>.lottie` files are the masters. The app plays the same animation from `assets/lottie/json/clio_<mood>.json` (DESIGN §13.2's fallback JSON, extracted byte-for-byte; `segments.test.ts` checks they match), so code can read the markers. To update a mood: replace the `.lottie`, re-extract its `a/*.json` (or `animations/*.json`) to `json/clio_<mood>.json`, run `npx jest`. PNG fallback: `clio_<mood>.png`; moods without one use the nearest (`focused`, `peek` → neutral; `unimpressed` → flustered).

**`registry.ts`**: `clio[mood] = { anim, segments, png, ratio }` (`ratio = h / w` of the canvas, 15/16) and `REQUIRED[mood]`, the markers §13.3 asks for.

**`segments.ts`** (pure): `readSegments(anim)` maps the file's markers to §13.2 names. The delivered files use `intro` / `idle` for `in` / `loop`; both spellings are read. With no loop marker, `loop` = whatever follows `in`, or the whole file. `segmentMs(s, name)` gives a segment's length; code never hard-codes segment timings (only `HOP_AIR_FALLBACK_MS` when a file has no `hop_air`).

**`ClioStage.tsx`** (DESIGN §12.3) is the only way to show an animated Clio. **Every Lottie Clio hovers; never mount `ClioAnim` outside it.** Props `{ mood, width, tier: 'float' | 'ambient' | 'focus', surface: 'paper' | 'teal', intro?, pose?: 'stand' | 'lean', hopKey?, hold?, glow?, motionLines?, decorative? }`. The stage's box is the canvas (`width × width·ratio`); glow, shadow and lines overflow it. Stack (bottom → top): glow (teal) → shadow → motion lines (O1, O4) → Clio.
- Hover tiers `hover.float` (rise 10, 3.2 s, tilt ±1.5° over 6.4 s), `hover.ambient` (3, 4.0 s), `hover.focus` (2, 5.0 s). `lift = amp × (0.5 − 0.5 cos 2πφ)`; Clio `translateY −lift`, `rotate tilt × sin 2πφ₂`; shadow scale `1 − 0.02 lift`, opacity `1 − 0.035 lift`; glow scale `1 + 0.004 lift`; lines `translateY −0.6 lift`. All on `Animated` with the native driver. The phase is continuous across tier changes. On first appearance `amp` eases in over 800 ms, later changes 400 ms.
- `hold`: amp → 0 (400 ms; 0 ms for a hop) while the parent moves Clio, and automatically during one-shots (`in`, `out`, `hop_*`, `lean_in`, `lean_out`); back to the tier's rise after.
- Shadow: teal = ellipse 0.6 × width, 16 tall, `brand.oval` radial fade, top edge 14 below the canvas, plus `filter: shadow.clioDrop` on the canvas and, with `glow`, a radial glow (`tealGlow` 0% → `glowMid` 45% → transparent) of that diameter (O1 440 · O3 280 · O4 480 · G2 520). Paper / night = contact shadow, ellipse 0.45 × width, 6 tall, `contactShadow`, centred on the feet line.
- `motionLines` (O1 .40, O4 .36 of canvas height): two concentric arcs per side in a 28×40 box, stroke 3.5 `decoLine`, round caps, 40 outside each side, mirrored; opacity 1 → .6 → 1 over 2.4 s; fade in after Clio lands.
- Mood change: 120 ms crossfade, both players inside the same stage.
- App inactive: the clock and the Lottie pause and resume where they stopped. Reduce motion: no hover, no tilt, shadows at rest, Lottie holds the resting loop's first frame, one-shots are skipped. (Low Power Mode has no API without a new package; not done.)
- Feet: Clio's feet are at `FEET_Y` (91%) of the canvas height. Place a stage so its feet line sits on the surface (book top, shelf line, or on teal the ground above the oval): `feetInset(width)` = canvas bottom to feet.
- `hopKey` change: `hop_crouch` → `hop_air` → `hop_land`, with the canvas arc (up 14 and back) during `hop_air`. With no hop markers, only the arc plays (over `hop_air`'s length, or `HOP_AIR_FALLBACK_MS`). `pose="lean"`: `lean_in` → `lean_loop`; back to `stand`: `lean_out` → `loop`. Missing lean markers: the plain `loop` plays and only code moves the canvas.
- Accessibility label `clio, <mood>`; `decorative` repeats get none.

**`ClioAnim.tsx`** (internal): plays one mood with `lottie-react-native`. Starts with `in` when `intro` and the file has it, then the resting loop. A `loop` with a `loop_alt` is chained by hand (1–2 loops, then one `loop_alt`); other loops loop natively. Plays only after `onAnimationLoaded`; always 1× speed. If the file fails, it shows the mood's PNG (still inside the stage, still hovering).

**`ClioStill.tsx`**: the PNG, never moving. Only under 48 dp (G1 reply header, 24), in system UI and in exported images.

**Sizes** (canvas width, `clioSize`, DESIGN §3.4): G1 reply 24 (still) · S1 peek 84 · O3 120 · T2, T3 120 · T1, T4, T6, T7 130 · T5 170 · O1 220 · O4 240 · G2 260.

**Per screen** (file · segments · size · tier): O1 neutral · loop · 220 · float · glow 440 · lines .40. O3 neutral · 120 · float · glow 280. O4 flustered · in → loop · 240 · float · glow 480 · lines .36. T1 neutral · 130 · ambient. T2 focused · loop, hop per new book · 120 · focus. T2 paused neutral · ambient. T3 excited · lean · 120 · focus (no tilt). T4 excited · in → loop · 130 · ambient. T5 unimpressed · in → loop · 170 · ambient. S1 peek · in → loop · 84 · ambient. G2 excited · in → loop · 260 · float · glow 520. Sheets over the timer keep the timer's Clio at ambient.

`metro.config.js`: default Expo config plus `config.resolver.assetExts.push('lottie')`.

Timer screens show the mood Clio **without cosmetics** (section 21.2). The kit's dressed-up Clio only appears in the wardrobe and the unlock reveal.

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
| `graceS` | int | 8 (options `GRACE_OPTIONS`: 5 / 8 / 15 / 30) |
| `language` | `'clean'\|'spicy'` | `clean` |
| `theme` | `'system'\|'light'\|'dark'` | `system` |
| `keepAwake` | bool | false |
| `haptics` | bool | true |
| `sounds` | bool | true |
| `subjectId` | int | 1 |
| `clionaLineDay` | `YYYY-MM-DD` | `''` |

Repo functions (all `async`, all take/return plain objects with camelCase fields):
- `sessions.ts`: `createSession({startedAt, plannedS, subjectId}) → id` (sets tz offset, outcome running) · `finishSession(id, outcome, focusedS, endedAt)` · `reopenSession(id)` (outcome running, ended_at null, excuse_used 1) · `getSession(id)` · `listSessions(fromMs, toMs)` (outcome ≠ running) · `lastFinishedSession()` · `countSessions()` · `countCompleted()` · `sumFocusedSince(ms)` (outcome ≠ running) · `focusedToday(now)` · `countCompletedToday(now)` (outcome completed, ended since local midnight) · `setSessionSubject(id, subjectId)` (moves a running round to another subject)
- `leaves.ts`: `addLeave(sessionId, leftAt, backAt, counted)` · `uncountLastLeave(sessionId)` · `countLeavesToday(now)` (counted = 1)
- `goals.ts`: `activeGoals()` (closed_at null) · `winGoal()` · `replaceGoals(kinds[], winKind, target, now)` (closes old active goals, inserts new) · `setWon(id, at)` · `setMilestone(id, m)` · `setMissedSeen(id)`
- `subjects.ts`: `listSubjects()` (archived 0) · `addSubject(name, now) → id` · `getSubject(id)` · `renameSubject(id, name)` · `archiveSubject(id)` (never id 1)
- `settings.ts`: `getSettings()` · `setSetting(key, value)`
- `bags.ts`: `getBag(key)` · `getAllBags()` (lineService keeps the bags in memory, since `pickLine`'s bag IO is synchronous) · `saveBag(key, remaining[], lastShown)`
- `timerState.ts`: `loadTimerState(settings)` (returns `initialState` if no row; fills fields added since the row was saved) · `saveTimerState(state)`
- `backup.ts`: section 14

"Today" = from local midnight (`new Date(now); setHours(0,0,0,0)`) to now.

---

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

---

## 10. Timer engine (`src/core/engine.ts`, pure)

```ts
import { BOOK_MINUTES, SESSION_GAP_MS } from '../config';
import type { EngineSettings, TimerState } from './types';

export type { Phase, TimerState, EngineSettings } from './types';

export const initialState = (s: EngineSettings): TimerState =>
  ({ phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, roundsDone: 0, leftAt: null, pending: null,
     roundStartedAt: null, lastRoundEndAt: null, excusePassUsed: false });

export const elapsedAt = (t: TimerState, at: number) =>
  t.elapsedBeforeS + (t.phaseStartedAt === null ? 0 : Math.max(0, Math.floor((at - t.phaseStartedAt) / 1000)));
export const remainingAt = (t: TimerState, at: number) => Math.max(0, t.phasePlannedS - elapsedAt(t, at));
export const isPaused = (t: TimerState) => t.phase !== 'idle' && t.phaseStartedAt === null;
export const phaseEndAt = (t: TimerState) =>
  t.phaseStartedAt === null ? null : t.phaseStartedAt + (t.phasePlannedS - t.elapsedBeforeS) * 1000;
export const nextRestIsLong = (t: TimerState, s: EngineSettings) => (t.roundsDone + 1) % s.roundsBeforeLong === 0;

// books in a full round: ceil(focus ÷ 5)
export const plannedBooks = (plannedS: number) => Math.ceil(plannedS / (BOOK_MINUTES * 60));
// books from focused seconds: book 1 lands on start, then one every 5 min (25 min → 0, 5, 10, 15, 20)
export const booksFor = (focusedS: number, plannedS: number) =>
  Math.min(plannedBooks(plannedS), Math.floor(focusedS / (BOOK_MINUTES * 60)) + 1);
export const booksAt = (t: TimerState, at: number) =>
  t.phase === 'focus' ? booksFor(elapsedAt(t, at), t.phasePlannedS) : 0;

export const sessionExpired = (t: TimerState, now: number) =>
  t.phase === 'idle' && t.lastRoundEndAt !== null && now - t.lastRoundEndAt >= SESSION_GAP_MS;

// "done for now", or 2 h after the last round: back to ready, round 1; the "it was a call" pass resets
export const endSession = (t: TimerState, s: EngineSettings): TimerState =>
  ({ ...t, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, leftAt: null, roundsDone: 0, lastRoundEndAt: null, excusePassUsed: false });

// a round that failed (left past grace, or given up) at `at`: back to ready; roundsDone unchanged
export const failRound = (t: TimerState, at: number, s: EngineSettings): TimerState =>
  ({ ...t, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0,
     sessionId: null, leftAt: null, lastRoundEndAt: at });

export type EngineEvent =
  | { type: 'focusCompleted'; sessionId: number; endedAt: number; focusedS: number }
  | { type: 'restEnded'; endedAt: number }
  | { type: 'sessionEnded' };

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
              sessionId: null, roundsDone: long ? 0 : cur.roundsDone + 1, lastRoundEndAt: end };
    } else {
      events.push({ type: 'restEnded', endedAt: end });
      cur = { ...cur, phase: 'idle', phaseStartedAt: null, phasePlannedS: s.focusMin * 60, elapsedBeforeS: 0 };
    }
  }
  if (sessionExpired(cur, now)) {
    events.push({ type: 'sessionEnded' });
    cur = endSession(cur, s);
  }
  return { state: cur, events };
}
```

Round labels: idle and focus "round `roundsDone + 1` of `roundsBeforeLong`" (`timer.focusLabel`, paused `timer.pausedLabel`). Rest: "then round `roundsDone + 1`"; long rest: "then round 1".

---

## 11. Timer store (`src/store/timer.ts`, zustand)

State: `{ t: TimerState, todayS: number, chipLine: string | null, excuseLine: string | null, notifGranted: boolean, hydrated: boolean, subjects }`. Settings live only in the settings store (`useSettings.getState().settings`). Actions run one at a time through a queue, so the tick and AppState events never interleave. Tested in `src/store/__tests__/timer.test.ts` with an in-memory fake DB.

Every action ends with: `saveTimerState(t)` → `syncNotifications(t, now)` → `set(...)`.

`Pending` (persisted inside `TimerState`, so a cold start still shows the right screen; `src/core/types.ts`):
```ts
type Pending =
  | { screen: 'done'; sessionId: number; minutes: number; books: number; seed: number; line: string;
      goalJustWon: boolean; showClionaLine: boolean }
  | { screen: 'left'; sessionId: number; minutes: number; books: number; seed: number; leftAt: number;
      leavesToday: number; line: string; excuseAvailable: boolean; gaveUp: boolean }
  | { screen: 'goal-won' };
```
`app/_layout.tsx` watches `t.pending`. When it is set and the current route is not `/${pending.screen}`, it calls `router.push('/' + pending.screen)`. The screen clears `pending` through its own action. T4 shows once per round: straight away in the app, otherwise the next time the app opens.

Actions (exact behaviour):

- **`hydrate(now)`**: load settings, timer state, subjects. If `t.leftAt !== null` → `handleReturn(now)`. Else run `tick(now)` (no sounds from here). Set `todayS = focusedToday(now)`. Set `chipLine`: if `countSessions() = 0` → line from `first_session`; else if `lastFinishedSession().endedAt` is more than `IDLE_OPEN_HOURS` ago → line from `idle_open`; else null. Set `notifGranted` from `Notifications.getPermissionsAsync()`. `hydrated = true`.
- **`tick(now, live = false)`**: `advance(t, now, settings)`. `live` = the screen's 1-second interval saw it happen: only then a completed round plays `ching()`. For each event: `focusCompleted` → `onFocusCompleted(event)`; `restEnded`, `sessionEnded` → nothing more (the engine already reset the round count and the excuse pass). Save if anything changed.
- **`onFocusCompleted(e)`** (internal): `finishSession(e.sessionId, 'completed', e.focusedS, e.endedAt)`. Run goal check (section 13) → `{ milestoneLine, justWon }`. Line = `milestoneLine ?? pickLine('complete', { focusMin: e.focusedS/60, slots: { minutes } })`. `showClionaLine` = `settings.clionaLineDay !== today` (if true, set `clionaLineDay = today`). Set `pending = { screen: 'done', ..., minutes: round(e.focusedS/60), books: plannedBooks(e.focusedS), seed: t.roundStartedAt }`. Refresh `todayS`. (The success haptic plays when T4 mounts.)
- **`start(now)`**: runs `tick` first (an expired session resets), then only when `phase = 'idle'` and nothing is pending. `id = createSession({ startedAt: now, plannedS: focusMin*60, subjectId })`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: focusMin*60, elapsedBeforeS: 0, sessionId: id, leftAt: null, roundStartedAt: now }`. `chipLine = null`. `ching()`. (The light haptic comes from the primary button's release.) Book 1 lands now (hop).
- **`pause(now)`**: only in focus and running. `elapsedBeforeS = elapsedAt(t, now)`, `phaseStartedAt = null`.
- **`resume(now)`**: only when paused. `phaseStartedAt = now`.
- **`giveUp(now)`** (after the confirm sheet): only in focus. `focusedS = elapsedAt(t, now)`; `finishSession(sessionId, 'cancelled', focusedS, now)` (no leave row). `pending = { screen: 'left', gaveUp: true, line: copy.left.gaveUpLine, excuseAvailable: false, leavesToday: countLeavesToday(now), leftAt: now, minutes: round(focusedS/60), books: booksAt(t, now), seed: t.roundStartedAt, sessionId }`. `t = failRound(t, now)`. Keep-awake off. Refresh `todayS`.
- **`skipRest()`**: only in rest/long_rest. `t → idle` (phasePlannedS = focusMin*60, elapsedBeforeS 0).
- **`doneForNow()`** (T4): `t = endSession(t)`: idle, round 1, excuse pass back.
- **`markLeft(at)`**: only if `phase = 'focus'`, not paused, `leftAt = null`. Set `leftAt = at`.
- **`handleReturn(now)`**: if `leftAt = null` → `tick(now)` and return. `away = now - leftAt`. If `away < graceS*1000` → `leftAt = null`, return. Otherwise:
  1. `focusedS = elapsedAt(t, leftAt)`; `finishSession(sessionId, 'left', focusedS, leftAt)`; `addLeave(sessionId, leftAt, now, 1)`.
  2. `leavesToday = countLeavesToday(now)`; tier = `min(3, leavesToday)` (kept for the T5 chip; leave roasts don't use it, see 16.3).
  3. `pct = clamp(round(focusedS / session.planned_s * 100), 0, 100)`; `doneToday = countCompletedToday(now)` (the round just left has outcome `left`, so it isn't counted). `line = pickLine('leave', { tier, minutes: round(focusedS/60), focusMin: focusedS/60, pct, doneToday, leaves_today: leavesToday })`.
  4. `pending = { screen: 'left', sessionId, minutes: round(focusedS/60), books: booksFor(focusedS, plannedS), seed: t.roundStartedAt, leftAt, leavesToday, line, excuseAvailable: !t.excusePassUsed, gaveUp: false }`.
  5. `t = failRound(t, leftAt)` (roundsDone unchanged). Haptics: light per falling book, then warning (T5 plays them). Refresh `todayS`. No sound.
- **`excuse(now)`** (not `useExcuse`: the React Compiler reads `use…` names as hooks): only when `pending.screen = 'left'` and `excuseAvailable`. `reopenSession(sessionId)`; `uncountLastLeave(sessionId)`. `focusedS = session.focused_s`. `t = { ...t, phase: 'focus', phaseStartedAt: now, phasePlannedS: session.planned_s, elapsedBeforeS: focusedS, sessionId, leftAt: null, pending: null, roundStartedAt: session.started_at, excusePassUsed: true }`. Sets `excuseLine` (the `excuse` line), shown as a SpeechChip on the timer screen for 3 s, and returns it.
- **`clearPending(now, next?)`**: sets `pending = null`; if `next = 'goal-won'`, sets `pending = { screen: 'goal-won' }`.
- **`setSubject(id)`**: `setSetting('subjectId', id)`. Allowed in every phase; during focus it also moves the running round to the new subject (`setSessionSubject(sessionId, id)`).

`settings` store (`src/store/settings.ts`): `{ settings, load(), update(key, value) }`. `update` writes the DB and, if the key is `focusMin`, calls the timer store's `applyFocusLength()` (idle only: `t.phasePlannedS = focusMin*60`). Changes apply to the next phase.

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

Kinds and labels: `exams` "ace exams" (icon `GraduationCap`), `studies` "better at studies" (`BookOpen`), `biz` "build a biz" (`TrendingUp`), `work` "work" (`Briefcase`).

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
- `exportAll()`: JSON `{ app: APP_NAME, version: 1, exportedAt, subjects, sessions, leaves, goals, settings }` (not bags, not timer_state). Write to `new File(Paths.cache, EXPORT_PREFIX + localDay(now) + '.json')` (e.g. `cliocus-export-2026-12-05.json`) with expo-file-system, then `Sharing.shareAsync(file.uri, { mimeType: 'application/json' })`.
- `importAll()`: `DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })` → read the file text → parse → check `version === 1` and the 5 arrays exist → in one transaction delete those tables' rows and insert the imported rows (keep ids) → reset `timer_state` to `initialState` → reload stores. On any failure, change nothing and return an error string from `copy.ts`.
- The confirm step is a `Sheet` with title "replace everything?", body "this wipes what's on this phone and loads the file.", primary "replace", quiet link "cancel".

---

## 15. Notifications (`src/services/notifications.ts`)

Setup (in `_layout.tsx`):
- `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) })` (app open = no banners).
- `Notifications.setNotificationChannelAsync(NOTIF_CHANNEL, { name: 'timer', importance: Notifications.AndroidImportance.HIGH })`.

`syncNotifications(t, now)` runs after every store action (so opening the app cancels everything pending):
1. `cancelAllScheduledNotificationsAsync()`.
2. If `t.leftAt !== null`: schedule one `nudge` line at `max(t.leftAt + graceS * 1000, now + 1000)` (when grace runs out).
3. Else if focus and running: schedule `notif_rest` at `phaseEndAt(t)`, and `notif_back` at `phaseEndAt(t) + (nextRestIsLong ? longRestMin : restMin) * 60_000`.
4. Else if rest/long_rest and running: schedule `notif_back` at `phaseEndAt(t)`.

At most one pending notification per type. Each: `scheduleNotificationAsync({ content: { title: APP_NAME, body: line }, trigger: { type: SchedulableTriggerInputTypes.DATE, date: new Date(ms), channelId: NOTIF_CHANNEL } })`. Lines are always picked with `language: 'clean'`, even with spicy on. Never the streak, never marketing. The system default sound.

Permission: asked only on O4 (`requestPermissionsAsync`). If not granted, P1's screen group shows a "notifications · off" row that opens the app's Android notification settings.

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
| `text` | lowercase, slots in `{}`. ≤ 70 chars for lines in `lines.en.json` (DESIGN §2.1); leave roasts may run to 140 (16.3). |
| `spicy` | optional mild-swearing version, or null. In-app only: never in notifications or share images. |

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

All copy keys are in `src/copy.ts` (section 18). One primary button per screen, none while the timer runs. Bottom padding 44 under a lone primary, 30 when a link and note sit under it. Motion timelines for every transition are in DESIGN §12.8; follow them.

### Flow (DESIGN §11.1)
```
first launch → O1 → O2 → O3 → O4 → (wipe) → T1
T1 → T2 → (focus ends) → T4 → T3 → T1 (round n+1) → …
T2 → (leaves past grace, comes back) → T5 → T2
T2 → give up → confirm → T5 (gave-up variant)
T4 → (win goal reached) → G2 → goal editor → timer
T1 / T2 / T3 → T6 subject sheet · T7 menu sheet
T7 → S1 · G1 · P1 · talk to clio
G1 → change goals → goal editor (O2 → O3 as a teal modal)
```

### Onboarding (TealScreen, always `light`, `pad.onboarding` sides)
Status 54 → top bar 56 (back + progress, none on O1) → content centred vertically → CTA pinned. Step change: outgoing content x −24 and fades (200 `easeIn`); incoming from x +24 (240 `easeOut`) at 120; progress → new width (420); bubbles glide to new homes (700). Back mirrors it.
- **O1 `/onboarding/hello`**: bubbles `o1`. ClioStage neutral 220, float, glow 440, motion lines .40. Clio → 52 → SpeechCard with tail: `hello.title` (`h1card`) / `hello.sub` (`onbSub`). Primary `hello.cta` → `/onboarding/goals`. Entry timeline §12.8 (bubbles in at 200, Clio rises with `springLand` at 240, lines 600, card 840, button 1000). `sound.pop()` the first time O1 ever appears.
- **O2 `/onboarding/goals`**: bubbles `o2`. No Clio. Top bar: back → O1, ProgressBar `onboarding` 1/3. SpeechChip `goals.chip` → 26 → 2×2 grid of ChoiceCards, gap 12: exams (GraduationCap), studies (BookOpen), biz (TrendingUp), work (Briefcase). Tap toggles; pick 1–2. A 3rd pick shakes that card (warning haptic) and swaps the chip to `goals.refusal` for 2 s; nothing changes. The first pick is the win goal. Primary `common.next`, disabled until one is picked → `/onboarding/win`.
- **O3 `/onboarding/win`**: bubbles `o3`. Top bar back + progress 2/3. ClioStage neutral 120, float, glow 280. SpeechCard with tail `win.title` / `win.sub` → Segmented `win.hours` | `win.exam` (default hours). Hours: Stepper (`win.hoursFmt`, default 50). Exam: Field with the date (`d mmm`, default today + `EXAM_DEFAULT_DAYS`, min tomorrow) + Stepper (`win.examHoursFmt`, default 60). Primary `common.next`: `replaceGoals` → `/onboarding/notify`.
- **O4 `/onboarding/notify`**: bubbles `o4`. Top bar back + progress 3/3. ClioStage flustered 240, float, `intro`, glow 480, motion lines .36. SpeechCard `notify.title` / `notify.sub`. Primary `notify.allow` → Android permission prompt → set `onboarded` → wipe to T1 whatever the answer. QuietLink `notify.notNow` → same without asking. Wipe: a paper/night circle grows from the tap point (600 `easeInOut`, leading edge `shadow.wipe`); `clio_neutral` at 100 rides its top edge and drops onto T1's shelf, growing to 130 (`springLand`).
- **Goal editor** (`/onboarding/goals?edit=1` → `/onboarding/win?edit=1`): a brand-teal modal, the same two screens. Step 1 shows a close IconButton instead of back; no O4; the last button is `common.save` → `/goals`.

### Timer `/` (Screen, palette from theme)
Status → TopBar (56) → stack area (8 above; height `stackAreaFor`) → timer block (22 above): TimerDigits → phase label `T v="label" inkMuted` → ProgressBar 250 wide (gap 8, bar 10 above) → flex spacer → bottom action, padding 0/24, bottom 44 (T3: 52, as in the mockup). The optional SpeechChip (`chipLine` on T1, or the excuse line) floats at the top of the stack area (8 down, centred), so the mockup's layout doesn't move.

The screen runs `setInterval(() => store.tick(Date.now()), 1000)` while focused or resting, and re-renders every second. Digits count down with no animation; the bar fills linearly. Accessibility: the timer reads "focus, round 1 of 4, 11 minutes 18 seconds left"; announce each book ("book 3 of 5") and phase changes, never every second.

- **T1 ready**: empty shelf (260), ClioStage neutral 130, ambient. Digits = `phasePlannedS`. Label `timer.focusLabel` (round `roundsDone + 1` of `roundsBeforeLong`). Bar 0. Primary `timer.start` → `start(now)`, `sound.ching()`. Start timeline: "start" fades out (160); Clio crossfades to focused and hops with book 1; canvas 130 → 120; round button and give up fade in at 200; hover eases to `focus` at 600.
- **T2 focusing**: BookStack, books = `booksAt`, plannedBooks = `plannedBooks(phasePlannedS)`, ClioStage focused 120, `focus` tier, hop per new book. Digits = remaining. Bar = elapsed / planned. Bottom: RoundIconButton (Pause) → 16 → QuietLink `timer.giveUp` → GiveUpSheet. No primary button. Sheets and in-app pages stay available; the subject chip still opens T6.
- **T2 paused**: label `timer.pausedLabel`. RoundIconButton shows Play. Digits and bar hold. Clio → neutral, ambient. Give up stays.
- **T3 rest / long rest**: the rest panel (stack-area height, 8 above, `bookFace`, 2 `bookBorder`, radius 18, 20 in from the sides, content at the bottom with gap 16 and 18 bottom padding) fades in behind the stack (600). Its shelf line is `bookBorder`; its SpeechChip face is `bg`. Full stack of the finished round (`books = plannedBooks(focusMin*60)`, same seed), shelf 290; ClioStage excited 120, `pose="lean"`, `focus` tier with no tilt, on the stack's right side, feet on the shelf. SpeechChip inside the panel: a `rest` line (picked once on entering rest); long rest uses `timer.longRestLine`. Digits = rest remaining. Label `timer.restLabel` (n = `roundsDone + 1`) / `timer.longRestLabel`. Bottom: QuietLink `timer.skipRest` → T1 (n+1). At 0 → T1 (n+1): Clio `lean_out` to the shelf centre, books file off to the right, panel fades out (400), ready UI crossfades in at 300.
- **Give-up sheet** (`sheets/GiveUpSheet.tsx`): title `giveUp.title` (`sheetTitle`), body `giveUp.body` (`body` inkSoft), primary `giveUp.keep` (closes), QuietLink `giveUp.confirm` → `giveUp(now)`.
- **Excuse line**: after `useExcuse`, a SpeechChip with the excuse line shows in the chip row for 3 s.
- Keep-awake: `useKeepAwake()` while `phase = 'focus'` and `settings.keepAwake`.

### T4 `/done` (Screen)
TopBar, then stack area 268 (no gap above): the finished stack (`pending.books`, `pending.seed`), ClioStage excited 130, `intro`, ambient, on top. Text column, padding 18/24/0, gap 6, centred: `T v="h1"` `done.headline` (`{mins}` = `mins(minutes)`) → `T v="body" inkSoft` = `pending.line` → Cards row, padding 18/20/0, gap 12, flex 1: `done.today` + today duration (`stat`); `done.winGoal` (gap 8) + ProgressBar **teal** `animate` (mockup) + `T v="label"` ink `done.goalProgress` (hidden with no win goal; the today card then fills the row). Bottom (padding 0/24/30, gap 16): primary `done.next` → `clearPending(goalJustWon ? 'goal-won' : undefined)`, `router.replace('/')` (T3 with the rest time left, or T1 n+1 if rest is already over). QuietLink `done.doneForNow` → `clearPending()`, `doneForNow()`, `router.replace('/')`. If `showClionaLine`: `T v="note" inkMuted` `done.clionaLine` at the very bottom → `Linking.openURL(CLIONA_URL)`. Timeline §12.8 (T2 → T4). If the bar reaches 100%, the T4 → G2 wipe starts 400 ms after it fills.

### T5 `/left` (Screen)
TopBar, then stack area 262, shelf 330 (mockup: 30 in from each side, 10 up): BookStack `mode="toppled"` with `pending.books` and `pending.seed`, ClioStage unimpressed 170, ambient, centred among the fallen books (topple timeline in section 9). Content centred, padding 20/24/0, gap 10: `T v="h1"` `left.headline` (`mins(minutes)`) → `T v="clioLine"` = `pending.line` → (6 more above) InfoChip `v="chip"` with the clock icon: `left.chip` (`{time}` = `clock(leftAt)`, `{nth}` = `ordinal(leavesToday)`); on the 1st leave today `left.chipFirst`. Bottom (padding 0/24/30, gap 16): primary `left.goAgain` → `clearPending()`, `start(now)`, `router.replace('/')`. If `excuseAvailable` (link and note in a column, gap 8): QuietLink `left.excuse` → `excuse(now)` (restore timeline §12.8), `router.replace('/')`, with `T v="note" inkMuted` `left.excuseNote` under it.
- **Gave-up variant** (`gaveUp`): the line is `left.gaveUpLine`; no chip, no excuse link.

### Sheets
- **T6 SubjectSheet**: title `subjects.title` (`sheetTitle`). Wrapping sheet SubjectChips, gap 10; the last is `subjects.new` → an inline text-field chip (max `SUBJECT_NAME_MAX`, placeholder `subjects.placeholder`); return adds it (max `SUBJECT_MAX` subjects). Long press a chip: system menu `subjects.rename` / `subjects.delete` (delete archives; "general" can't be deleted). Primary `subjects.use` with the selected name → `setSubject`, close. Selecting a chip: selection haptic.
- **T7 MenuSheet**: rows h68, IconTile + `T v="row"` + ChevronRight 20 `iconMuted`, 2 `line` dividers: stats (BarChart3) → `/stats`, goals (Target) → `/goals`, settings (SlidersHorizontal) → `/settings` (teal tiles); talk to clio (MessageCircle, **orange** tile) → `Linking.openURL(CLIONA_URL)`. Pages: the sheet closes (220), then the page slides in from the right (320 `easeOut`).

### S1 `/stats`
Sub-page skeleton: BackHeader `stats.title` → ScrollView (padding 20, gap 14, 14 top) that scrolls under the pinned peek.
- Segmented (h36) `stats.week` | `stats.month` | `stats.all`. Ranges: `rangeFrom(range, now, firstStartedAt)` → now; week = this week from Monday, month = this calendar month, all = everything.
- Card: `T v="sheetTitle"` `stats.when` + Heatmap.
- Row of 2 Cards: `stats.longest` + `longest()`; `stats.totalWeek` / `totalMonth` / `totalAll` (by range) + `total()`; values with `dur()`.
- Card: `stats.bySubject` + SubjectBars (`bySubject()`: top 3 + others). Hidden when empty.
- Card: `stats.shelf` + `stats.stacksSoFar` (all-time completed rounds) + ShelfRow (`shelfDays(sessions, from, now)`).
- **Peek** (pinned to the bottom): an 84×40 `overflow: hidden` window holding ClioStage peek 84 (`intro`, ambient, canvas top −6), sitting on the top edge of a one-line `surface` card (2 `line`, radius 18) with `T v="body"` `stats.peek` (`{time}` = `weakHour(map)`); a 40-tall fade from transparent to `bg` above it. The peek rises from +40 (420 `easeOut`) 400 ms after the page lands. With no weak hour (or no data) the line is `stats.empty`.
- Empty range: the heatmap shows every cell at step 0, no subject card, `stacksSoFar` with 0, peek line `stats.empty`.

**Heatmap** (`src/core/stats.ts` + `src/ui/Heatmap.tsx`):
- `heatmap(sessions, fromMs, toMs): number[7][24]` minutes. For each session, its focus span is `[started_at, started_at + focused_s*1000]` (pauses ignored). Shift to local time with `tz_offset_min`, split across hour boundaries, add minutes to `[weekday][hour]`, weekday Mon = 0 (`(getUTCDay() + 6) % 7` on the shifted ms). Week shows the sums; month and all show `averageHeatmap(map, from, to)` (per weekday-hour average).
- Colour: `heatLevels(map)` → step 0 (no focus) or 1–4 by quarters of the user's own non-zero cells; palette `heat0`…`heat4`.
- Cells 10×10, radius 3, gap 2. Day labels `T v="micro" inkMuted` mon…sun, 24 wide. Hour labels every 6 h (`stats.hours`: 12a 6a 12p 6p).
- First appear: columns fade in left → right, 10 ms stagger. Range change: 300 ms crossfade.
- `bestHour(map)` = hour with the most minutes summed over days ("9 pm"). `weakHour(map)` = least-focus hour between the first and last hours with focus (needs a span of 3+ hours). `longest(sessions)` = max `focused_s`. `total(sessions)` = sum. `bySubject(sessions)` = top 3 + others.

### G1 `/goals`
BackHeader `goals.title` → padding 20, gap 14:
- Win goal card: `tint`, 2 `tintBorder`, 5 `tintEdge`, radius 18, padding 18/16. `T v="label" inkSoft` `goals.winLabel` → `cardTitle` kind label → `T v="body" inkSoft` target (`goals.hoursTarget` or `goals.examTarget`) → ProgressBar orange (10 above) → `T v="label"` `goals.progress` + (exam) `goals.daysLeft`.
- Clio reply: ClioStill neutral 24 + `T v="label" inkMuted` "clio", then `T v="clioReply"` a `goal_progress` line (picked once per screen open).
- Other goals: Cards with `item` kind label + `T v="note" inkMuted` `goals.tracking`.
- Missed state: the `goal_missed` line replaces the reply; primary becomes `goals.setNext`. Won state (`won_at` set): `goals.wonNote` under the bar; primary `goals.setNext`.
- Primary `goals.change` → goal editor.

### G2 `/goal-won` (TealScreen)
Bubbles `g2` + the celebration bubbles (first appearance only). ClioStage excited 260, `intro`, float, glow 520. `T v="display"` white with `textShadow` `0 2px 0 brand.textShadow`: `won.title` (scales .96 → 1). SpeechChip with a `goal_win` line (slot `goal_target`). SpeechCard (no tail) with 3 rows h44 (`T v="row"`): `won.hours`, `won.stacks`, `won.bestDay`. Primary `won.cta` (onTeal) → `clearPending()`, goal editor. Success haptic when the wipe ends.

### P1 `/settings`
BackHeader `settings.title` → ScrollView padding 20, gap 14. Each group: `T v="label" inkMuted` group label (4 inset) above a Card shell (padding 0/14/0/16). Rows h42 (h50 with a control), label `T v="link"`, 2 `line` dividers. Value rows are `SelectRow`s.
- timer: focus length (`FOCUS_OPTIONS`, `settings.minFmt`) · rest (`REST_OPTIONS`) · long rest (`LONG_REST_OPTIONS`) · long rest after (`LONG_AFTER_OPTIONS`, `settings.roundsFmt`). Changes apply to the next phase.
- clio: clio's language Segmented clean | spicy · grace before it counts (`GRACE_OPTIONS`, `settings.secFmt`).
- screen: keep screen awake Toggle · vibration Toggle · sounds Toggle · theme (system / light / dark) · and, when notifications are off, `settings.notifications` with value `settings.notifOff` → `Linking.openSettings()`.
- your data: export (Download) → `exportAll()`; import (Upload) → confirm Sheet → `importAll()`; `T v="note" inkMuted` `settings.dataNote`.
- about: talk to clio → `CLIONA_URL`; privacy → `Linking.openURL(CLIONA_URL + '/timer-privacy')`; version shows `Constants.expoConfig?.version` (expo-constants).

### Haptics (DESIGN §14)
Primary button release: impact light. Choice card / chip select: selection. Refusal shake: warning. **Book lands: none; never buzz during focus.** Round done (T4): success. Topple (T5): impact light per book, then warning when Clio pops in. Goal won: success when the wipe ends. All off when `settings.haptics` is false.

---

## 18. `src/copy.ts` (write exactly this)

```ts
export const copy = {
  common: { next: 'next', back: 'back', save: 'save' },
  units: { minute: '{n} minute', minutes: '{n} minutes' },
  goalKinds: { exams: 'ace exams', studies: 'better at studies', biz: 'build a biz', work: 'work' },
  hello: { title: 'Ohh so you wanna focus fr...', sub: "fine. i'll watch. quietly. mostly.", cta: 'ok' },
  goals: {
    chip: 'what are we doing this for? pick 1 or 2.', refusal: '1 or 2. i said 1 or 2.',
    title: 'goals', winLabel: 'win goal', hoursTarget: '{h} hours', examTarget: '{h} hours before {date}',
    progress: '{done} of {target}', daysLeft: ' · {d} days left', tracking: 'tracking, no target',
    change: 'change goals', setNext: 'set the next one', wonNote: 'done. you won this one.',
  },
  win: { title: 'what counts as winning?', sub: 'pick one. you can change it later.', hours: 'hours', exam: 'exam date',
         hoursFmt: '{v} hours', examHoursFmt: '{v} hours before then' },
  notify: { title: "i need to ping you when time's up.", sub: "phone's locked, i can't exactly tap your shoulder.",
            allow: 'allow', notNow: 'not now' },
  timer: {
    start: 'start', giveUp: 'give up', skipRest: 'skip rest',
    focusLabel: 'focus · round {n} of {total}', pausedLabel: 'paused · round {n} of {total}',
    restLabel: 'rest · then round {n}', longRestLabel: 'long rest · then round 1',
    longRestLine: "long rest. go touch grass. i'll guard the books.",
    today: '{dur} today', todayZero: 'nothing yet today',
  },
  giveUp: { title: 'give up this round?', body: 'the stack falls. no take-backs.', keep: 'keep going', confirm: 'give up' },
  done: { headline: '{mins}. clean.', today: 'today', winGoal: 'win goal', goalProgress: '{done} of {target} hours',
          next: 'next round', doneForNow: 'done for now', clionaLine: 'clio talks back in another app →' },
  left: { headline: '{mins}.', chip: 'left at {time} · {nth} time today', chipFirst: 'left at {time}', goAgain: 'go again',
          excuse: 'it was a call, i swear', excuseNote: 'works once per session',
          gaveUpLine: 'you gave up. at least you were honest about it.' },
  subjects: { title: 'what are you on?', new: '+ new subject', placeholder: 'subject name', use: 'use {name}',
              rename: 'rename', delete: 'delete' },
  menu: { stats: 'stats', goals: 'goals', settings: 'settings', clio: 'talk to clio' },
  stats: { title: 'stats', week: 'week', month: 'month', all: 'all', when: 'when you actually focus',
           longest: 'longest stretch', totalWeek: 'this week', totalMonth: 'this month', totalAll: 'all time',
           bySubject: 'by subject', others: 'others', shelf: 'the shelf', stacksSoFar: '{n} stacks so far',
           peek: 'your {time} self needs a word.', empty: "nothing here yet. that's where you come in.",
           hours: ['12a', '6a', '12p', '6p'] },
  won: { title: 'you did it.', hours: '{h}h focused',
         stacks: '{n} stacks', bestDay: 'best day: {day}, {dur}', cta: 'set the next one' },
  settings: {
    title: 'settings', timer: 'timer', focusLen: 'focus length', rest: 'rest', longRest: 'long rest',
    longAfter: 'long rest after', clio: 'clio', language: "clio's language", clean: 'clean', spicy: 'spicy',
    grace: 'grace before it counts', screen: 'screen', keepAwake: 'keep screen awake while focusing',
    haptics: 'vibration', sounds: 'sounds', theme: 'theme', system: 'system', light: 'light', dark: 'dark',
    notifications: 'notifications', notifOff: 'off',
    data: 'your data', export: 'export', import: 'import',
    dataNote: 'everything stays on this phone. no account, no server.',
    about: 'about', clioRow: 'talk to clio', privacy: 'privacy', version: 'version',
    minFmt: '{v} min', secFmt: '{v} sec', roundsFmt: '{v} rounds',
    replaceTitle: 'replace everything?', replaceBody: "this wipes what's on this phone and loads the file.",
    replace: 'replace', cancel: 'cancel', importFailed: "that file didn't work. nothing changed.",
  },
  a11y: { menu: 'menu', subject: 'subject: {name}', pause: 'pause', resume: 'resume',
          timer: '{label}, {m} minutes {s} seconds left' },
  days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
  months: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
};
export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? String(v[k]) : `{${k}}`));
```

`src/core/format.ts`: `mmss(s)` → "25:00" (60 min shows "60:00"); `dur(s)` → "52 min" under 1 hour ("0 min" for 0), "1h 05m" otherwise; `mins(n)` → "1 minute", "11 minutes" (digits always, singular at 1); `hour12(h)` → "9 pm", "12 am"; `clock(ms)` → "11:42" (12-hour, no am/pm); `ordinal(n)` → "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st"; `dmmm(dateStr)` → "12 dec"; `localDay(ms)` → "YYYY-MM-DD".

Copy rules (DESIGN §2.1): all lowercase in source (never lowercased by code; the O1 headline is the signed-off exception). Headlines ≤ 40 characters. Digits for all numbers. No exclamation marks by default, max one per screen. No emoji, hearts or pet names.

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

- No Rive, no Reanimated (outside the cosmetics kit, 21.3), no extra libraries.
- No inline colours, fonts or UI text.
- No drop shadows on paper or night screens. Clio's contact shadow is the only one. On teal, shadows only from `shadow.*` (never black or grey).
- No orange or teal text. Text on orange or teal is `onAccent`.
- No white text except `display` headings on brand teal.
- No more than one primary button per screen, and none while the timer runs.
- No circular dial or seconds ring. No text on book spines.
- Don't theme onboarding: brand teal has no light or dark variant.
- Never roast during rest, pause, or a phone lock.
- Never buzz the phone during focus.
- Never redraw, tint or crop Clio (except the S1 peek window). No mouth. Never mount a Lottie Clio outside `ClioStage`.
- Don't animate bubbles or deco lines in Lottie, and don't let decoration touch text, cards, buttons or Clio.
- No network calls except `Linking.openURL` to `CLIONA_URL`.
- Never mention Cliona anywhere except the two places in section 1.
- No ads, account prompts, paywalls or streak guilt.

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
