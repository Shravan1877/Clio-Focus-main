# Cliocus spec · part 17 · screens

## 17. Screens

All copy keys are in `src/copy.ts` (`docs/spec/18-copy.md`). One primary button per screen, none while the timer runs. Bottom padding 44 under a lone primary, 30 when a link and note sit under it. Motion timelines for every transition are in DESIGN §12.8; follow them.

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
- **O3 `/onboarding/win`**: bubbles `o3`. Top bar back + progress 2/3. ClioStage neutral 120, float, glow 280. SpeechCard with tail (padding 20/18/18, gap 14) `win.title` / `win.sub` (`cardSub`, 15) → Segmented (`textV` `link`) `win.hours` | `win.exam` (default hours). Hours: Stepper (`win.hoursFmt`, default 50). Exam: Field with the date (`d mmm`, default today + `EXAM_DEFAULT_DAYS`, min tomorrow) + Stepper (`win.examHoursFmt`, default 60). Primary `common.next`: `replaceGoals` → `/onboarding/notify`.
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
TopBar, then stack area 262, shelf 330 (mockup: 30 in from each side, 10 up): BookStack `mode="toppled"` with `pending.books` and `pending.seed`, ClioStage unimpressed 170, ambient, centred among the fallen books (topple timeline in `docs/spec/09-book-stack.md`). Content centred, padding 20/24/0, gap 10: `T v="h1"` `left.headline` (`mins(minutes)`) → `T v="clioLine"` = `pending.line` → (6 more above) InfoChip `v="chip"` with the clock icon: `left.chip` (`{time}` = `clock(leftAt)`, `{nth}` = `ordinal(leavesToday)`); on the 1st leave today `left.chipFirst`. Bottom (padding 0/24/30, gap 16): primary `left.goAgain` → `clearPending()`, `start(now)`, `router.replace('/')`. If `excuseAvailable` (link and note in a column, gap 8): QuietLink `left.excuse` → `excuse(now)` (restore timeline §12.8), `router.replace('/')`, with `T v="note" inkMuted` `left.excuseNote` under it.
- **Gave-up variant** (`gaveUp`): the line is `left.gaveUpLine`; no chip, no excuse link.

### Sheets
- **T6 SubjectSheet**: title `subjects.title` (`sheetTitle`). Wrapping sheet SubjectChips, gap 10; the last is `subjects.new` → an inline text-field chip (max `SUBJECT_NAME_MAX`, placeholder `subjects.placeholder`); return adds it (max `SUBJECT_MAX` subjects). Long press a chip: system menu `subjects.rename` / `subjects.delete` (delete archives; "general" can't be deleted). Primary `subjects.use` with the selected name → `setSubject`, close. Selecting a chip: selection haptic.
- **T7 MenuSheet**: rows h68, IconTile + `T v="row"` + ChevronRight 20 `iconMuted`, 2 `line` dividers: stats (BarChart3) → `/stats`, goals (Target) → `/goals`, settings (SlidersHorizontal) → `/settings` (teal tiles); talk to clio (MessageCircle, **orange** tile) → `Linking.openURL(CLIONA_URL)`. Pages: the sheet closes (220), then the page slides in from the right (320 `easeOut`).

### S1 `/stats`
Sub-page skeleton: BackHeader `stats.title` → ScrollView (padding 14/20/0, gap 12, mockup) that scrolls under the pinned peek (bottom padding = the peek's height).
- Segmented (h36, `textV` `chip`) `stats.week` | `stats.month` | `stats.all`. Ranges: `rangeFrom(range, now, firstStartedAt)` → now; week = this week from Monday, month = this calendar month, all = everything.
- Card (padding 14/14, gap 10): `T v="row"` (16/800, mockup) `stats.when` + Heatmap.
- Row of 2 compact Cards (padding 12/16, gap 2), gap 12: `T v="label" inkMuted` `stats.longest` + `T v="stat"` `longest()`; `stats.totalWeek` / `totalMonth` / `totalAll` (by range) + `total()`; values with `dur()`.
- Card (gap 12): `T v="row"` `stats.bySubject` + SubjectBars (`bySubject()`: top 3 + others). Hidden when empty.
- Card (gap 12) that bleeds off the right edge (no right border, right radii 0, padding 14/0/14/16): baseline row (padding-right 20) `T v="row"` `stats.shelf` + `T v="label" inkMuted` `stats.stacksSoFar` (all-time completed rounds) → ShelfRow (`shelfDays(sessions, from, now)`).
- **Peek** (pinned to the bottom): an 84×40 `overflow: hidden` window holding ClioStage peek 84 (`intro`, ambient, canvas top −6), 2 over the top edge of a one-line `surface` card (2 `line`, radius 18, padding 12/16) with `T v="sub"` (15/600, mockup) centred `stats.peek` (`{time}` = `weakHour(map)`); a 40-tall fade from transparent to `bg` above it; the peek block is `bg` with padding 0/20/34. The peek rises from +40 (420 `easeOut`) 400 ms after the page lands. With no weak hour (or no data) the line is `stats.empty`.
- Empty range: the heatmap shows every cell at step 0, no subject card, `stacksSoFar` with 0, peek line `stats.empty`.

**Heatmap** (`src/core/stats.ts` + `src/ui/Heatmap.tsx`):
- `heatmap(sessions, fromMs, toMs): number[7][24]` minutes. For each session, its focus span is `[started_at, started_at + focused_s*1000]` (pauses ignored). Shift to local time with `tz_offset_min`, split across hour boundaries, add minutes to `[weekday][hour]`, weekday Mon = 0 (`(getUTCDay() + 6) % 7` on the shifted ms). Week shows the sums; month and all show `averageHeatmap(map, from, to)` (per weekday-hour average).
- Colour: `heatLevels(map)` → step 0 (no focus) or 1–4 by quarters of the user's own non-zero cells; palette `heat0`…`heat4`.
- Cells 10×10, radius 3, gap 2. Day labels `T v="heatDay" inkMuted` (11/800, line height 10, mockup) mon…sun, 24 wide, 6 from the cells. Hour labels `micro` every 6 h (`stats.hours`: 12a 6a 12p 6p), a 14-tall row 4 below, 30 in.
- First appear: columns fade in left → right, 10 ms stagger, 160 each (~400 total). Range change: 300 ms crossfade.
- `bestHour(map)` = hour with the most minutes summed over days ("9 pm"). `weakHour(map)` = least-focus hour between the first and last hours with focus (needs a span of 3+ hours). `longest(sessions)` = max `focused_s`. `total(sessions)` = sum. `bySubject(sessions)` = top 3 + others.

### G1 `/goals`
BackHeader `goals.title` → padding 20/20/0, gap 22 (mockup):
- Win goal card: `tint`, 2 `tintBorder`, 5 `tintEdge`, radius 18, padding 18/16. `T v="label" inkSoft` `goals.winLabel` → `cardTitle` kind label → `T v="body" inkSoft` target (`goals.hoursTarget`, or `goals.examTarget` + `goals.daysLeft` / `dayLeft` / `lastDay` / `datePassed`, e.g. "50 hours by 3 mar · 12 days left"; Sravan, 6 Dec 2026) → ProgressBar orange (10 above) → `T v="label"` `goals.progress`.
- Clio reply: ClioStill neutral 24 + `T v="label" inkMuted` "clio", then `T v="clioReply"` a `goal_progress` line (picked once per screen open).
- Other goals: Cards with `row` kind label + `T v="noteLg" inkMuted` `goals.tracking` (14, mockup). Win goal target line `T v="sub" inkSoft` (15, mockup).
- Missed state: the `goal_missed` line replaces the reply; primary becomes `goals.setNext`. Won state (`won_at` set): `goals.wonNote` under the bar; primary `goals.setNext`.
- Primary `goals.change` → goal editor.

### G2 `/goal-won` (TealScreen)
Bubbles `g2` + the celebration bubbles (first appearance only). ClioStage excited 260, `intro`, float, glow 520. `T v="display"` white with `textShadow` `0 2px 0 brand.textShadow`: `won.title` (scales .96 → 1). SpeechChip with a `goal_win` line (slot `goal_target`). SpeechCard (no tail) with 3 rows h44 (`T v="row"`): `won.hours`, `won.stacks`, `won.bestDay`. Primary `won.cta` (onTeal) → `clearPending()`, goal editor. Success haptic when the wipe ends.

### P1 `/settings`
BackHeader `settings.title` → ScrollView padding 14/20 (44 at the bottom), gap 14 (mockup). Each group: `T v="label" inkMuted` group label (4 inset, gap 6) above a Card shell (padding 0/14/0/16). Rows h42 (h50 with a control, gap 10 next to a toggle), label `T v="link"` (`linkWrap` 15/1.25 for keep screen awake), 2 `line` dividers, ChevronRight 18. Value rows are `SelectRow`s.
- timer: focus length (`FOCUS_OPTIONS`, `settings.minFmt`) · rest (`REST_OPTIONS`) · long rest (`LONG_REST_OPTIONS`) · long rest after (`LONG_AFTER_OPTIONS`, `settings.roundsFmt`). Changes apply to the next phase.
- clio: clio's language Segmented clean | spicy · grace before it counts (`GRACE_OPTIONS`, `settings.secFmt`).
- screen: keep screen awake Toggle · vibration Toggle · sounds Toggle · theme (system / light / dark) · and, when notifications are off, `settings.notifications` with value `settings.notifOff` → `Linking.openSettings()`.
- your data (card padding bottom 10): export → `exportAll()`; import → file picker (`readImportFile()`) → confirm Sheet → `importAll()`; plain rows with a chevron, as the mockup (no Download/Upload icons). `T v="noteWrap" inkMuted` `settings.dataNote` (padding top 2); a failed import shows `settings.importFailed` there in `ink` until the next tap.
- about: talk to clio → `CLIONA_URL`; privacy → `Linking.openURL(CLIONA_URL + '/privacy')` (https://www.thecliona.com/privacy, Sravan 6 Dec 2026); version shows `Constants.expoConfig?.version` (expo-constants).

### Haptics (DESIGN §14)
Primary button release: impact light. Choice card / chip select: selection. Refusal shake: warning. **Book lands: none; never buzz during focus.** Round done (T4): success. Topple (T5): impact light per book, then warning when Clio pops in. Goal won: success when the wipe ends. All off when `settings.haptics` is false.

## 17.T Tasks screens (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).
> **Built in Phase 10 from the mockup (`design/Tasks Mobile UI.dc.html`, 6 Dec 2026).** Where this subsection and the mockup differed, the mockup won (CLAUDE.md rule 10) and the text below was corrected; PHASES.md Decisions log, phase 10, lists each change.
Every size and spacing comes from the TS1 mockup (`design/Tasks Mobile UI.dc.html`; CLAUDE.md rule 10). What's below is behaviour.

- **TS1 `/tasks`** (sub-page, slides in from the right like stats/goals/settings): BackHeader `tasks.title` + an add (+) button. Reached from a new menu row `tasks` (T7, between goals and settings) and from T6's `tasks.manage`.
  - **Open tasks grouped by goal**: one card per active goal with open tasks (win goal first; header: the goal's icon tile, kind and hours, `tasks.goalHours` for the win goal with a target, else `tasks.goalSoFar`). Tasks with `goal_kind` NULL or an inactive kind sit in the win goal's card. Each row: title (wraps), RoundDots, `tasks.onTimer` on the current task (book-face fill), and a "start" chip. **Tap a row → `TaskSheet` edit** (no long press). **"start"** → that task on the timer (`setTask`), a rest is skipped, a round starts, back to the timer (`dismissTo('/')`).
  - **Done today** (`tasks.doneToday`): tasks struck today, struck through in `inkMuted`, dots all `bookEdge`. Tap → edit (raising rounds reopens one). There is no "earlier" list: the list empties at midnight (struck tasks are archived on the next open); archived tasks stay in S1.
  - **Add (+)** → `TaskSheet` add: title (with an `n/40` counter), goal chips (default the win goal; hidden with one goal), rounds stepper with dots (default 1). Edit adds the quiet `tasks.delete`, which deletes at once (no confirm in the mockup). At `TASK_OPEN_MAX` open tasks the + is disabled.
  - **Empty** (no open and no done-today tasks): Clio peeking (84 in an 84×40 window) over a speech card with `tasks.emptyLine`, primary `tasks.add` at the bottom.
- **T1 / T2 / T3**: the top bar chip shows the current task's title (or `tasks.none`) and its dots (8), truncated so it stays 8 clear of the today chip; tap → T6 `TaskPicker`. Below 375 wide the today chip drops "today". At a strike the chip falls back to "just focus" at once.
- **T6 task sheet**: title `tasks.pickTitle`, the "just focus" row, then one labelled group per goal with open tasks (rows with dots and a check on the current one), then the quiet `tasks.manage` → `/tasks`. Tap a row to pick it and close. No "+ new task", no "use {name}".
- **T4**: when `pending.task` is set, a chip under Clio's line: dots (10), the title, `done.taskRound` ("· round {done} of {planned}"; title only for a task with no round count). This round's dot fills with a pop at 120 ms. On a strike (T4b): Clio's line is `done.taskStruckLine` (in place of the complete line; a milestone line still wins), the title is struck (2 px bar, 280–600 ms ease-out, text to `inkMuted`) and the line fades up 600–840 ms. Reduce motion: the end state.
- **T5**: nothing about tasks (no strike, no line).
- **S1**: "by subject" → `stats.byTask` ("by task"): `byTask()` groups minutes by task, archived and deleted tasks included under their titles; "just focus" is a row like any other.
- **G1**: the second goal's card line (13.T).

### Goal deadlines (Sravan, 6 Dec 2026; built; not in the mockup, placements in the PHASES Decisions log)
- **O3** is one step per picked goal (`i`), each the mockup's O3 unchanged in look: SpeechCard `win.title` + `win.subFor` ("for {goal}. you can change it later.") → Segmented `win.noDeadline` | `win.pickDate` (default pick a date) → no deadline: Stepper (`win.hoursFmt`, default 50); pick a date: Field (`win.deadline`, default today + `EXAM_DEFAULT_DAYS`, min tomorrow) + Stepper (`win.examHoursFmt`, default 60). Onboarding: O2 · O3 × goals · O4 (progress 1/n … n/n). Editor: O2 · O3 × goals, "save" on the last; `retry=1` (G1's "try again") skips O2.
- **G1**: each goal says its target and deadline (`goals.byTarget` + days note, or `goals.hoursTarget`) and its state. The second goal's info card, once it has a target, holds the win card's lines (target `noteLg`, orange bar, progress label, won note); tracked only keeps `goals.trackedHours`. Clio's reply: `goal_missed` for a failed goal, else `goal_win`, else `goal_progress`. Primary `goals.setNext` when a goal is won or failed, else `goals.change`; a failed goal adds QuietLink `goals.tryAgain` 16 under it.
- **T4**: the goal card is the goal the round counted toward (label `done.winGoal` or the second goal's kind) and ends with `T v="label" inkMuted` the deadline (`done.goalBy` + days note, or `done.goalNoDeadline`).
- **TS1**: each goal header reads `tasks.goalHoursBy` + days note or `tasks.goalHoursOpen` (wraps right-aligned, at most 58 % of the row).
- **G2** shows the goal just won (either goal).
