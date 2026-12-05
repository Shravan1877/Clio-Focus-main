# Cliocus spec · part 06 · ui components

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
| `Segmented` | 2 `line`, radius 14, padding 4 (3 `compact`), gap 4; fill `surface` (`light.bg` inside teal cards). Segment h40 (36 on S1, 30 compact). Selected: `bookFace`, 2 `bookBorder`, 3 `bookEdge`, radius 10, text ink (`textV`: O3 `link` 15, S1 `chip` 14, P1 `label` 13, per the mockup). Unselected: no fill, `inkSoft`. The selected pill slides, 240 ms `easeOut`. P1 uses `inline` (mockup): content-sized segments h30, padding 0/12, gap 2, container padding 3, radius 12, fill `bg`, pill radius 9; the pill slides and resizes. |
| `Field` | O3 date field. `surface`, 2 `line`, radius 18, h60, padding 0/20. Leading Calendar 20 `iconMuted`, value `T v="value"` ink, trailing `T v="label" inkMuted`. Tap opens the Android date picker. Focused: border `teal500`. |
| `Stepper` | Field shell with padding 0/8, gap 8: 40 buttons (minus, plus) at either side, drawn as in the mockup (`surface`, 2 `line`, radius 14, icon 18 at stroke 2.4, no shadow even on teal), value `T v="value"` (tabular) + unit `T v="sub" inkSoft` (15, mockup), baseline-aligned, gap 6. Props `value, min, max, step, unit`. Hours step 5, range 5–500. Long press repeats. |
| `SelectRow` | Settings value row: label `T v="link"`, value `T v="rowValue" inkSoft`, ChevronRight 18 `iconMuted` (mockup). Tap opens a pull-down list of options (a `Sheet`: the row's label as `sheetTitle`, one h50 `link` row per option, the current one with Check 18 `teal500`, 2 `line` dividers). Rows come from `SettingsGroup` / `SettingsRow` (`src/ui/SettingsGroup.tsx`). |
| `Toggle` | 52×32, radius 16, padding 0/3, no side border (mockup). On: `teal500` track, 3 `teal700` bottom edge, 24 knob `bg` on the right. Off: `line` track, 3 `lineStrong` edge, knob left. Knob and track 200 ms `easeOut`. |
| `Sheet` | RN `Modal` transparent. Scrim `scrim` fades in 200 ms; panel in with `springSheet` from below; out 220 ms `easeIn`; drag follows the finger, dismiss past 30% of its height or 800 dp/s; tap the scrim closes. Panel `bg`, top radius 18, 2 `line` top border, padding 10/24/44. Grab handle 40×5, radius 3, `lineStrong`. No shadow. |
| `BackHeader` | h64, padding 0/20, 2 `line` bottom border. Back chevron 22 (44 hit) + `T v="header"`. |
| `TimerDigits` | `mm:ss` with `T v="timer"`. Every digit sits in a fixed cell the width of "0" (measured once), the colon in a fixed cell, so digits never shift. Digits never animate. |
| `TopBar` | h56, padding 0/20, three columns (`1fr auto 1fr`). Left: IconButton with the mockup's menu icon (two long lines and a short one; `ui/icons.tsx`) → MenuSheet. Centre: SubjectChip → SubjectSheet (in every phase). Right: InfoChip with an 8 `teal500` dot + `timer.today`; at zero `timer.todayZero` with a `lineStrong` dot; tap → `/stats`. |
| `BookStack` | `docs/spec/09-book-stack.md`. |
| `MiniStack` | S1 shelf column: mini books h10, radius 3, widths 34–44, offsets −2/0/+2 (`miniBook(day, j)`, the mockup's formula), `bookFace` / 2 `bookBorder` / 3 `bookEdge`, 1 per completed round. |
| `Heatmap` | `docs/spec/17-screens.md` (S1). |
| `SubjectBars` | Row: name and value (`T v="chip"`, 14/800, mockup), bar 6 below (h12, radius 6, track `line`, fill `teal500` + 3 inner bottom `teal700`, mockup; width relative to the top subject). Rows 12 apart. Top 3 subjects + an `stats.others` row if there are more. Grow from 0 on first appear (600 ms `easeOut`, 60 ms stagger); range change 420 ms. |
| `ShelfRow` | Horizontal ScrollView that bleeds off the right edge. One column per day (48 wide, gap 16): MiniStack → 48×2 `line` shelf → day `T v="shelfDay"` inkMuted (12/800, mockup), gap 6, bottoms aligned. Oldest left; opens scrolled so today is at the right edge. Columns fade up, 30 ms stagger (the last 8 columns; older ones are just there). |

Press feedback everywhere is the edge collapse (or scale .94 on icon buttons). Rows flash `line` for 120 ms. No ripple, no opacity flash. Numbers that change crossfade 200 ms; no rolling counters. Text that enters fades and rises 12, 240 ms `easeOut`.

## 6.T Task components (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

Sizes, colours and type come from the TS1 / T6 / T4 mockup once it exists (`docs/tasks-design-brief.md`; CLAUDE.md rule 10). Reuse before adding:

| Component | Use |
|---|---|
| `RoundDots` | `●●○○`: `rounds_planned` dots, the first `rounds_done` filled (`teal500` + `teal700` inset, like the progress bar), the rest outlined (`line-strong`). Nothing for a task with no round count. a11y `copy.a11y.dots`. |
| `TaskRow` | One task on TS1: title (`T v="row"`), RoundDots, goal label under it if the list isn't grouped. Tap selects (open tasks only); long press → delete confirm; a chevron or an edit affordance per the mockup opens `TaskSheet` in edit mode. Struck tasks: title struck through, `inkMuted`. |
| `TaskSheet` | Add and edit. A `Sheet` with: `Field` (title, max 40), `Segmented` (the user's 1 or 2 goals, kind labels from `goalKinds`; hidden with one goal), `Stepper` (rounds, limits from `plannedRange`, `docs/spec/13-goals.md` 13.T2; hidden when it's null), primary `Button` save, `QuietLink` delete (edit only). |
| `TaskPicker` | T6, the old `SubjectSheet` renamed (it is "the task sheet" in copy). Chips: "just focus" first, open tasks (with RoundDots inside multi-round chips if the mockup shows them), "+ new task" (opens `TaskSheet` add), quiet link `tasks.manage` → `/tasks`. `SubjectChip` becomes `TaskChip` (same two looks). |
| `TaskBars` | `SubjectBars` renamed, same look (S1 "by task"). |

Reused as they are: `Sheet`, `Field`, `Stepper`, `Segmented`, `SelectRow`/`OptionsSheet` (if the mockup uses a pull-down for the goal), `Button`, `QuietLink`, `Card`, `BackHeader`, `Screen`, `ClioStill`/`ClioStage` (empty state).
