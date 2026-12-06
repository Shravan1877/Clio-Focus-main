# PHASES.md — Cliocus build plan

**How to run:** open Claude Code **inside this repo folder** and send:

> Read PHASES.md (short). Open the phase file for the first unticked phase, read only the spec files on its Read line, do that phase only. Tick tasks in the phase file, tick the phase in Status here, add a Log line, copy the phase's checks into the Review list here, commit, stop.

Claude does one phase per run, and inside it only stops for the cases below.

---

## Hands-free rules

1. **One phase per run.** Read PHASES.md (short). Open the phase file for the first unticked phase, read only the spec files on its Read line, do that phase only. Tick tasks in the phase file, tick the phase in Status here, add a Log line, copy the phase's checks into the Review list here, commit, stop. (Only once `npx tsc --noEmit` and `npx jest` pass.)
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
| `CLIONA_URL` | `https://www.thecliona.com` (decided 6 Dec 2026; the official site, where the terms and conditions live) |
| Privacy policy URL | `https://www.thecliona.com/privacy` (decided 6 Dec 2026; P1 opens `CLIONA_URL + "/privacy"`) |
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
- [x] Phase 4 — Onboarding and goals
- [x] Phase 5 — Stats
- [x] Phase 6 — Settings and backup
- [x] Phase 7 — Daily goal, streaks and achievements
- [x] Phase 8 — Cosmetics kit: wardrobe and unlock reveal
- [ ] Phase 9 — Release prep
- [x] Phase 10 — Tasks (v1.1; built before Phase 9, Sravan, 6 Dec 2026)

---

## Phase index

| Phase | Goal | File |
|---|---|---|
| 0, 1, 2A, 2 | Setup, pure logic, design v2.1 catch-up, data and timer flow (done) | `docs/phases/done-0-to-2.md` (archive, do not read) |
| 3 | Book stack, animation, sheets, dark mode | `docs/phases/phase-3.md` |
| 4 | Onboarding and goals | `docs/phases/phase-4.md` |
| 5 | Stats | `docs/phases/phase-5.md` |
| 6 | Settings and backup | `docs/phases/phase-6.md` |
| 7 | Daily goal, streaks and achievements | `docs/phases/phase-7.md` |
| 8 | Cosmetics kit: wardrobe and unlock reveal | `docs/phases/phase-8.md` |
| 9 | Release prep | `docs/phases/phase-9.md` |
| 10 | Tasks (v1.1): tasks replace subjects; starts with a design check that stops if TS1 isn't in `design/` | `docs/phases/phase-10.md` |

---

## Starter line bank

Moved to `docs/phases/starter-line-bank.md`.

---

## Waiting on Sravan

| Phase | What's needed | Placeholder used |
|---|---|---|
| pre-9 | **T5 loop, part not confirmed from code.** After the two fixes above, if "go again" still lands on "0 minutes. you gave up" about a second into the new round, Claude needs a Metro log of it (dev build, `[achievement]` lines show when a give-up is recorded) or the exact taps. Checked: every writer of `pending`, `giveUp` (only from the sheet's confirm), `start`/`clearPending` order in "go again", hydrate and the saved state (store tests pass), the leave detector (a leave makes the "you left" variant, not "you gave up"), `dismissTo('/')`, the reveal gate and screen freezing (off). | none |
| 2A | **Later, not blocking release (Sravan, 6 Dec 2026).** Lottie markers per DESIGN §13.3. Delivered files: **neutral** has no markers (needs `loop`, `loop_alt`); **focused** needs `loop_alt`, `hop_crouch`, `hop_air`, `hop_land`; **excited** needs `lean_in`, `lean_loop`, `lean_out`; **flustered** and **unimpressed** need `loop_alt`; **peek** has no markers (needs `in`, `loop`). Files say `intro` / `idle` instead of `in` / `loop`. Canvas is 350×328, not 640×600 (same 16:15 ratio, so fine). | `intro` → `in`, `idle` → `loop`; no loop marker → whole file loops; no hop markers → code-only hop arc (300 ms); no lean markers → T3 plays `loop` while code moves Clio. `segments.test.ts` lists what's missing and will fail (on purpose) when new files arrive, so the list gets updated. |
| 10 | **Done-row strike thickness.** TS1's "done today" rows use React Native's line-through, which can't be set to the mockup's 2 px (it draws the font's own thickness). T4's strike is a drawn 2 px bar as in the mockup. Say if the done rows need the drawn bar too. | RN line-through |
| 10 | **Sheet over the keyboard.** The add/edit sheet moves up by the keyboard's height (Keyboard events) and scrolls; not checked on a phone here. If it hides the field or jumps, say so. | keyboard-height padding |

---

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
| 4 | Phase 4 checks 1–4 (fresh install shows the four teal onboarding screens and "allow" asks for permission; a 5-hour goal changes the round-done line at 25/50/75 %; reaching it, "next round" opens "you did it."; an exam-date goal past its date via the G1 title long-press shows the missed line and "set the next one"). |
| 4 | O1: the pop plays the very first time only (not when coming back from O2, not after a restart). Bubbles scale in at 200 with a stagger, Clio rises, card then "ok" fade in. |
| 4 | Onboarding steps: bubbles glide to each step's homes and keep drifting; content comes in from the right (from the left going back); the progress bar grows. Check no bubble sits on text, cards or Clio on a small phone (the exclusion check isn't built). Check the screens below never show through the transparent steps. |
| 4 | O2: tap a 3rd card: it shakes, the phone buzzes, the chip says "1 or 2. i said 1 or 2." for 2 s. Badge pops in; card colours fade. |
| 4 | O3: segmented pill slides; stepper long press repeats; the date picker opens with tomorrow as the earliest day and the field border turns teal while it's open. |
| 4 | O4: "allow" / "not now": a paper (or night) circle grows from where you tapped, then T1. Clio does not ride the wipe edge (not built). |
| 4 | G1: win card, Clio reply with the still Clio, other goals; "change goals" opens the teal editor (close button, 2 steps, "save" back to goals with the new goal). Won state shows "done. you won this one." and "set the next one". |
| 4 | T4 goal bar fills from before this round to after it. G2: excited Clio, title, line, 3 rows; "set the next one" → editor → save → timer. Back from G2 doesn't bring G2 back. |
| 5 | After a few days of use, the heatmap matches when you actually studied, subjects add up, and the shelf shows one small stack per finished round. |
| 5 | S1 looks like the mockup: segmented (h36), heatmap card, the two info cards, by subject, the shelf card bleeding off the right edge, the peek card pinned at the bottom with Clio's top peeking out of its 84×40 window. The content scrolls under the peek's fade. |
| 5 | Heatmap day labels (11 on a line height of 10, as in the mockup) aren't clipped on Android. If they are, tell Claude; it gets logged (CLAUDE.md rule 10). |
| 5 | Motion: heatmap columns fade in left → right on open; switching week / month / all crossfades the heatmap (300) and slides the segment; subject bars grow on open (600, stagger) and resize on a range change (420); the shelf opens scrolled to today and its last columns fade up; the peek rises ~0.7 s after opening and plays `in` → `loop`. With "remove animations": all of it is just there. |
| 5 | Empty state (fresh install): every heatmap cell is step 0, no "by subject" card, "0 stacks so far", peek line "nothing here yet. that's where you come in." |
| 6 | Changing focus length to 30 min changes the next round, not the current one (while idle, T1's digits change at once). Rest / long rest / long rest after / grace apply from the next phase. |
| 6 | Spicy language uses spicy lines where they exist (notifications stay clean). |
| 6 | Export, clear app data, finish onboarding, import: all sessions, goals and subjects are back (and the settings). The share sheet offers `cliocus-export-YYYY-MM-DD.json`. Importing a non-backup file shows "that file didn't work. nothing changed." under the data card and changes nothing. |
| 6 | Turn notifications off in Android settings: back in the app, P1's screen group shows "notifications · off", and tapping it opens the app's Android settings. (The note is on P1, not the timer screen: 2A decision.) Turning them back on hides the row. |
| 6 | P1 looks like the mockup: group labels, card shells, h42 rows, the inline clean/spicy segmented (pill slides and resizes), the toggle (track and knob 200 ms; vibration and sounds rows aren't in the mockup and copy the keep-awake row). Keep screen awake now works on T2 (Phase 3 item). Theme switch recolours the app. |
| 6 | The pull-down sheets (focus length, rest, long rest, long rest after, grace, theme): the current option has a teal check; picking one closes the sheet. |
| 7 | Streak count's look and placement: T1's label under the digits reads "focus · round 1 of 4 · 3-day streak" (only on T1, only with a streak of 1+); S1 has a second row of compact info cards, "streak" (e.g. "3 days") and "freezes held" ("1 of 2"). Neither is in the mockup: say if you want them elsewhere. |
| 7 | Daily goal on G1 (an info card under the other goals, "daily goal · 50 min a day", tap → pull-down list) and P1 (timer group, "daily goal" row). Changing it on one shows on the other; lowering it below today's minutes counts today at once. |
| 7 | Dev time-travel (long-press G1's title = +1 day; the streak re-checks): hit the goal 7 days running → streak 7, freezes "1 of 2", `cliocus_streak_7` and `cliocus_first_daily_goal` in the Metro log (`[achievement] …`). Skip a day → the freeze is used (streak carries on, `cliocus_first_freeze`). Reach 8+, skip 2 days with no freeze left → break (`cliocus_streak_break_8` once). Give up a round under a minute → `cliocus_abandon_first` and `cliocus_speedrun_fail`. Each key logs once ever. |
| 7 | No streak in notifications, no "you'll lose your streak" anywhere. |
| 7 | Export then import: the streak and achievements come back (backup version 2). An older version 1 file still imports. |
| 8 | **Make a new dev build** (expo-crypto and the cosmetics kit's Reanimated code are native). |
| 8 | Fresh install, menu → wardrobe: 7 starter items owned, Sea Bed equipped; the 17 prizes locked, the non-joke ones with their goal and "x of y" bar. No chat items anywhere. Airplane mode from first launch changes nothing (no network at all). |
| 8 | Hit the daily goal for the first time: the participation trophy reveal plays after the round (over T4), not during it. A reveal earned by leaving shows over T5. Pause mid-round and check no reveal appears. |
| 8 | Equip / Later on the reveal; equip and unequip in the wardrobe; the look survives a restart. |
| 8 | The wardrobe and reveal in light and dark (P1 theme set to light, dark and system): do they sit well next to Cliocus's paper/night screens? The kit uses its own fonts (Outfit) and capitalised labels. Say if they clash. |
| 8 | Clio's language spicy, then earn a prize whose text swears (e.g. 10 hours via dev time): the reveal shows the doc's wording; clean shows the clean line. |
| pre-9 | **T5 loop fix:** give up → "go again": the round keeps running (watch it past a minute). From T5 open menu → wardrobe, then close it: you're back on the same T5 (no second topple). Android back on T5 brings T5 back. After "done for now", and after a round plus its rest, T1 shows "start". |
| pre-9 | **Editing the cycle:** during a round, menu → settings: change focus length, rest, long rest and "long rest after"; the running round is unchanged, the next phase uses the new values. From T4 and T5, menu → settings and goals open and stay open. Lower "long rest after" to 2 after round 3: this round ends in a long rest; T1 never reads "round 4 of 2". |
| pre-9 | **Goals:** menu → goals → "change goals" → pick → save: back on G1 with the new goal. The win card reads e.g. "50 hours · no deadline" or "60 hours by 12 dec · 48 days left", and "34 of 60 hours done". Also from T4/T5 (menu → goals) and from G2's "set the next one". |
| pre-9 | **Frame rate:** judge fps on a release build (`eas build -p android --profile preview`), not a dev build: dev builds run JS unoptimised with the dev menu on and are much slower, so roughness on a dev build alone isn't a bug. Check T2 with Clio hovering through a few clock ticks and a book landing, T3, and the T5 topple. |
| pre-9 | **Focus length:** P1 → focus length → 45: the row reads 45 min, T1 shows 45:00 at once and after a restart. Tap options with a normal (slightly moving) finger in every pull-down list: each pick sticks. Dragging a sheet down still closes it. |
| pre-9 | **Wardrobe Clio:** menu → wardrobe: the preview shows our Clio (neutral, still) on the background, items on top of it, no orange blob. Equip a hat, outfit and prop: they sit on Clio, not under it. Earn a prize: the reveal shows the same Clio. Check light and dark (P1 theme). Needs a JS reload only. |
| 10 | **Update from v1:** install the v1.1 build over v1 with data: every old subject is a task with no goal and no dots; "general" shows as "just focus"; stats, the shelf and the win goal's hours are the same numbers as before. |
| 10 | **Strike:** add "biochem" for the second goal, 2 rounds: TS1 shows it in that goal's card with ○○. One round: T4's chip reads "biochem · round 1 of 2" (●○, the dot pops). The second: Clio says "off the list. i didn't even have to nag.", the title is struck, it moves to "done today", the top chip goes back to "just focus". |
| 10 | Leave or give up a round on a task: T5 has no task line, the dots don't change, the minutes still show in today and on the goal. |
| 10 | A "just focus" round counts toward the win goal on G1; a round on the second goal's task shows in that goal's "hours so far" (G1 and TS1's card header). |
| 10 | Edit (tap a row): lowering rounds stops at done + 1; raising rounds on a struck task reopens it. "delete" in the edit sheet: gone from TS1 and T6, its minutes stay in S1 and the goals. "start" on a row puts that task on the timer and starts a round (from rest too). 12 open tasks: the + is greyed out. |
| 10 | Next day: yesterday's struck tasks are gone from "done today" (archived; still in S1). S1 "by task" includes archived and deleted tasks. Export then import (v3), and import an old v2 file: tasks, dots and numbers come back. |
| 10 | TS1, the task sheet, T1's chip, T6 and T4's line match the mockup in light and dark; 40-character titles don't break the chip, T6 or the rows; on a 360-wide phone the today chip reads e.g. "2h 30m". The add sheet rides above the keyboard and scrolls on a small phone. Needs a JS reload only (no new dev build). |

---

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
| 2 | Settings live only in the settings store; the timer store reads them (`docs/spec/11-timer-store.md` had a copy in both) | One source of truth |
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
| 3 | New `src/ui/FadeIn.tsx` (fade + rise 12, 240 ms) for entering text, listed in `docs/spec/03-repo-layout.md` instead of the removed `ClioOnShelf.tsx` | DESIGN §12.7 "Text entering" |
| 4 | Mockup values over the spec (CLAUDE.md rule 10): O3/O4 card sub 15/600/1.45 (new `cardSub`), G1 target 15/600 (`sub`), G1 "tracking" 14/600 (`noteLg`), O2 chip line height 1.35 (`speechWrap`), stepper unit 15 and its buttons surface-faced with an 18 icon and no shadow, O3 segment text 15 (`Segmented` gets `textV`), G1 gap 22. `docs/spec/06` and `17` corrected | Mockup |
| 4 | O4 Clio 240 / glow 480 and G2 Clio 260 / glow 520 kept (mockup 200 / 236): DESIGN §3.4 bumps them so the Lottie body matches the tighter PNGs in the mockup | DESIGN §3.4 |
| 4 | Onboarding is one route group (`app/onboarding/_layout.tsx`) on one TealScreen: steps are transparent native-stack screens with no native animation; each step's content comes in itself (`StepIn`: x +24 → 0 and fade, 240 at 120; −24 when coming back). The outgoing step doesn't fade out (it is hidden at once) | Bubbles must persist across steps (§12.4.4); a native stack can't run DESIGN's two-sided step animation |
| 4 | Bubble drift values are seeded per slot (not per screen and slot), so a bubble keeps its loop while gliding between steps. The exclusion check (§12.4.5) and G2's celebration bubbles aren't built | A per-screen seed would make bubbles jump on every step; exclusion needs every content box measured |
| 4 | O4 → T1 wipe: the paper/night circle and the content fade are built; Clio riding the edge onto T1's shelf isn't (T1 is a separate screen). T4 → G2 opens G2 on "next round" (no paper → teal wipe, no auto-open when the bar fills) | Cross-screen Clio needs a shared overlay; PHASES review item 3 says "ok … opens" G2 |
| 4 | New setting `helloSeen` (O1's pop plays once ever, `docs/spec/08-data.md`); new copy `common.close`, `a11y.less`, `a11y.more`, `goals.clio` | 21.5 "once ever"; rule 4 |
| 4 | Pending `done` carries `goal: { beforeH, afterH, targetH }`; T4's bar fills before → after. Milestone line slots: `percent` = the milestone (25/50/75), `hours_left` rounded up, `days_left` only for exam goals | CLAUDE.md 13 leaves the numbers open |
| 4 | G1: "missed" shows whenever the exam date has passed and the goal isn't won (opening it still sets `missed_seen`); the won state shows a `goal_win` line as Clio's reply; G1 picks its reply on each focus | A one-time missed state would drop back to a negative "days left" |
| 4 | Goal editor: opens with the current goals picked and, when the win goal keeps its kind, its target; progress shows 1/2 and 2/2; close = back. From G2 it replaces G2 and "save" goes to the timer; from G1 "save" goes back to G1. The group fades in (root stack `fade`, 240) | DESIGN §18 gives the editor's chrome only |
| 4 | G2 clears the pending screen when it opens, so back or a restart never shows it twice; T4 keeps `goal-won` to itself while open (the root layout skips it there) | Avoids a race between T4's navigation and the root's pending watcher |
| 4 | The first-launch redirect runs in the root layout after hydrate and the splash hides one frame later, so T1 doesn't flash | PHASES 4.3 |
| 5 | Mockup values over the spec (CLAUDE.md rule 10): ScrollView padding 14/20/0, gap 12; card titles 16/800 (`row`, not `sheetTitle`); heatmap card padding 14/14, gap 10; info cards compact, gap 2; subject name/value 14/800 (`chip`), bars h12 radius 6 with the 3 teal700 inner edge; shelf card bleeds off the right edge; shelf day labels 12/800 (new `shelfDay`); heatmap day labels 11 with line height 10 (new `heatDay`); peek line 15/600 (`sub`), card padding 12/16, block padding 0/20/34. `docs/spec/06` and `17` corrected | Mockup |
| 5 | Heatmap first appear: 10 ms stagger (DESIGN §12.8 and `docs/spec/17`) with 160 ms per column, so the whole sweep is ~400 ms; the phase file's "20 ms stagger" isn't used | DESIGN v2.1 wins; 160 + 23 × 10 ≈ the phase file's 400 total |
| 5 | Range change: the new heatmap fades in over the old one (300); subject bars animate to their new widths (420); totals just change (no 200 ms number crossfade) | Numbers crossfade needs two stacked texts per value; left simple |
| 5 | Mini books use the mockup's own formula (`k = (day·7 + j·5) mod 6`, width 34 + 2k, offset ((k mod 3) − 1)·2) with `day` = days since 1970, so a day's stack never changes (`miniBook` in `core/books.ts`; `MINI_BOOK`, `SHELF_COL_W` in config) | Mockup |
| 5 | Shelf columns: only the last 8 (one screenful) fade up with the 30 ms stagger; older columns are there at once | "all" can hold hundreds of days; a full stagger would take seconds and is offscreen anyway |
| 5 | Peek rises 720 ms after the page opens (320 slide + 400); Clio mounts as it starts rising so `in` plays during the rise | No "page landed" event used; the slide is a fixed 320 |
| 5 | All stats use every finished round (completed, left, given up) for the heatmap, longest, totals and subjects; the shelf and "stacks so far" count completed rounds only. Running rounds are left out. Week/month/all filter by start time | DESIGN §1.1: focused minutes of a failed round still count |
| 5 | The peek's `{time}` is `weakHour` of the summed map (not the averaged one); subject names come from all subjects, archived too (`allSubjects()`), so old sessions keep their names | The weak hour is about the user's usual span, not weekday counts |
| 5 | Heatmap is hidden from screen readers (no copy key describes it); each subject row reads "name, value" | Rule 4: no inline text |
| 6 | Mockup values over the spec (CLAUDE.md rule 10): P1 padding 14/20 (not 20); value rows use ChevronRight (not ChevronDown); export / import are plain chevron rows (no Download / Upload icons); the clean/spicy segmented is the mockup's inline look (content-sized, gap 2, padding 3, radius 12, `bg` fill, pill radius 9; new `inline` prop, `radius.segmentRow`); toggle has no side border; keep-awake label 15/1.25 (new `linkWrap`), data note 12/1.4 (new `noteWrap`). `docs/spec/06`, `14`, `17` corrected | Mockup |
| 6 | Inline segments pad 12 + 2 on every segment (the pill's 2 border sits inside), so the control is 4 wider than the mockup's, where only the selected segment has a border | A sliding pill needs fixed segment sizes |
| 6 | Vibration and sounds rows aren't in the mockup: h50 toggle rows like keep-awake, in the order keep awake · vibration · sounds · theme · notifications (off only). ScrollView bottom padding 44 so the about card clears the nav bar | Spec 17 lists the rows; style copied from keep-awake |
| 6 | Pull-down list: a Sheet with the row's label as title and one h50 row per option, the current one with a teal check; picking closes it | Not in the mockup; DESIGN §10.19 says "pull-down menu", spec 06 says a Sheet |
| 6 | Import order: picker first, then the confirm sheet (DESIGN §11.2 and spec 14), not confirm then picker (spec 17). Split into `readImportFile()` + `importAll(data)`; pure checks in `src/core/backup.ts` (version 1, the 5 arrays, rows are objects of plain values, only known columns inserted). Subject 1 "general" is re-added if the file lacks it | DESIGN wins; no confirm when the picker is cancelled or the file is bad |
| 6 | A failed import shows `settings.importFailed` in place of the data note (ink) until the next export/import tap; a failed export (no share sheet) does nothing | No design for errors; keeps it inside the existing card |
| 6 | The about group keeps "talk to clio" (opens `CLIONA_URL`) as in the mockup, DESIGN and spec 17, although CLAUDE.md §1 lists only two Cliona mentions (menu row, T4 note) | Mockup and DESIGN agree; same label and target as the menu row |
| 6 | P1 re-reads the notification permission on focus and on return to the app and writes it to the timer store's `notifGranted` | So the row appears after turning notifications off in Android settings |
| 7 | Open numbers as 21.4 decided: daily goal default 50 (25/50/75/100/150); a freeze per 7 hit days in a streak (the 7th, 14th… day), hold max 2, auto-used on a missed day (the streak carries on without counting that day); Rest in Pieces when a streak of 8+ breaks, once; abandoned = `left` or `cancelled` (so give up also earns Caught Red-Handed); hours = focused time of every finished round, failed ones too; sessions = completed rounds; speedrun = an abandoned round with under 60 s focused | CLAUDE 21.4, Gamification doc §6; Sravan can change |
| 7 | A day counts when its focused minutes (every finished round, failed ones too, as the today chip counts them) reach the daily goal. A round belongs to the local day it started on, in the offset it was recorded with (`tz_offset_min`). Only today and yesterday are recorded (a round that crosses midnight), so changing the goal never rewrites old days; each hit-day record keeps the goal it was hit with | DESIGN §1.1 "minutes still count toward today and goals"; events, not totals |
| 7 | Today is never a miss (it isn't over); with today not yet hit the streak shown is the one through yesterday | No loss warnings: the count doesn't drop mid-day |
| 7 | Freezes held are kept after a break (they're only lost by use, and a break can only happen with none held) | Gamification doc: "never bought", nothing about losing them |
| 7 | Records follow the kit's rules (`id`, `app`, `kind`, times, `deleted_at`, `device_id`, `dirty`, local day): tables `streak_events` (day_hit / freeze_earned / freeze_used) and `achievements`. Ids are UUIDv5 under the kit's `PROJECT_NAMESPACE` (copied to `ID_NAMESPACE` in `src/config.ts`); achievement ids equal the kit's. UUIDv5 / SHA-1 written in `src/core/uuid.ts` (tested against RFC vectors) since `uuid` isn't in the package list; `deviceId` is a Math.random UUIDv4 kept in settings | Rule 3 (no new packages); kit CLAUDE.md §7 |
| 7 | Streak and achievement checks live in a small zustand store (`src/store/progress.ts`, its own queue); the timer store calls it after its own commit and swallows its errors, so a progress failure never breaks the timer. Also run after a daily goal change and on G1's dev +1 day | One place; the timer stays safe |
| 7 | Achievements fire on the leave itself; "it was a call" afterwards doesn't take Caught Red-Handed back | Once ever; Clio saw |
| 7 | Backup goes to version 2 with `streak_events` and `achievements` (hit days can't be rebuilt from sessions once past yesterday); version 1 files still import with those empty | Not listed in Phase 7, but import would otherwise lose the streak |
| 7 | Streak placement (not in the mockup): T1 appends " · {n}-day streak" to the round label under the digits (T1 only, streak ≥ 1); S1 adds a second row of the existing compact info cards: "streak" ("{n} days") and "freezes held" ("{n} of 2"), the same for every range. G1's daily goal is an info card under the other goals with a chevron, opening P1's pull-down list (`OptionsSheet`, split out of `SelectRow`); P1's row sits at the end of the timer group | In the style of existing chips, rows and cards; on the Review list |
| 7 | The achievement descriptions' clean/spicy versions are left to Phase 8 (they're only shown in the kit's reveal); `onAchievement` only logs in dev builds for now (`// PHASE 8`) | PHASES 7.4 |
| 8 | Kit **vendored** in this repo at `vendor/clio-cosmetics/` and installed as `file:./vendor/clio-cosmetics` (6 Dec 2026; it was a local path to `../../../Clio-Cosmetics/Clio-Cosmetics-Codebase` until then). No separate hosting, no GitHub tag. `.npmrc` sets `install-links=true`, so npm copies the kit (its `src` and `assets`) into `node_modules` instead of a symlink: a symlink would let Metro load the kit's own dev copy of React / React Native. **A kit code change means editing `vendor/clio-cosmetics`, deleting `node_modules/clio-cosmetics`, and running `npm install` again** (npm skips the copy while the kit's version is unchanged). `tsconfig.json` excludes `vendor/` and jest ignores it (the kit's own `test/` and `dev/` aren't Cliocus's) | Sravan, 6 Dec 2026 |
| 8 | Art delivery, option (2): the kit has no app-filtered bundle step (`bundle-all` isn't built). One-line kit change: `export { addArt } from './assets/art'` in the kit's `src/index.ts`, now part of the vendored copy (`vendor/clio-cosmetics/src/index.ts`). `scripts/build-cosmetics-art.mjs` (plain Node, ports the kit's `unzip.ts` / `art.ts`) checks each file's SHA-256 against the catalog and writes `src/cosmetics/cosmeticArt.generated.ts` (21 SVGs as text, 3 backgrounds as Lottie JSON); `addArt(...)` runs right before `initCosmetics` | PHASES 8.1 |
| 8 | Catalog: the kit reads only its own `assets/catalog.json` (46 items). `metro.config.js` resolves that import, when it comes from inside the kit, to `docs/cosmetics/catalog.cliocus.json` (24 items). The kit's validator accepts it as is. Checked in the exported Android bundle: all 24 ids, none of the 22 chat ids, no Supabase URL | CLAUDE 21.3 "build with that catalog … log how" |
| 8 | `initCosmetics({ app: 'cliocus', storageBaseUrl: '' })`: the kit's type requires the field; an empty URL makes every online step (catalog fetch, art download, foreground retry) return before any request. No Supabase, no sign-in | Fully offline, decision 1 Dec 2026 (rule 6: closest equivalent) |
| 8 | Reveals never interrupt focus: the kit plays a reveal as soon as it grants, so `src/services/cosmetics.ts` holds earned keys while `t.phase === 'focus'` (running or paused) and reports them when the phase leaves focus (T4 on a completed round, T5, rest, idle). On every app start all achievements on record are reported again (the kit ignores repeats), so a key earned before the app was killed, or restored by an import, still gets its prize | PHASES 8.5 |
| 8 | Reveal text: title from the doc; description clean unless Clio's language is spicy at the moment it's reported (the kit stores it then). Clean versions of the four that swear: "…you're paying for it.", "…nobody paid you a cent for it.", "…which is a real medical concern.", "…and a deeply committed one." | Gamification doc note in §5 |
| 8 | Wardrobe goals for locked prizes: daily goal once, 7 days in a row (current streak / 7), streak freeze, hours (whole focused hours / target), rounds (completed / target). Fail prizes (abandons, speedrun, Rest in Pieces) get no goal, so the kit shows its own "Earn it in Cliocus": they're one-time jokes, not targets | CLAUDE 21.4 tone |
| 8 | Wardrobe page `app/wardrobe.tsx`: the kit's `<Wardrobe />` inside `Screen` (safe area, status bar), slide-in like the other pages. No BackHeader: the kit has its own title and close. Menu row `wardrobe` under settings, teal tile, new `HangerIcon` in the menu icons' stroke style | Not in the mockup (CLAUDE 21.3) |
| 8 | The kit's screens keep the kit's own look (Outfit display font, its paper/midnight palette, capitalised labels such as "Wardrobe", "Headwear"). The kit picks light/dark from `useColorScheme()`, so the root layout passes P1's theme on with `Appearance.setColorScheme` ('auto' for system); this also makes Android's own dialogs follow P1's theme | 21.3: no theme options in the kit; a wrong-mode wardrobe would clash |
| pre-9 | Gamification numbers kept: daily goal default 50 (25/50/75/100/150), a freeze for every 7 hit days (max 2), Rest in Pieces on a break after 8+ days, giving up counts as abandoning, speedrun under 60 s | Sravan, 6 Dec 2026 |
| pre-9 | Streak placement kept (T1 round-label suffix, S1 info cards), and the vibration and sounds toggles stay in P1 | Sravan, 6 Dec 2026 |
| pre-9 | "talk to clio" stays in P1's about group; CLAUDE.md §1 and spec 20 now list three Cliona mentions (menu row, T4 note, P1 about row) | Sravan, 6 Dec 2026 |
| pre-9 | The equipped look resetting to Sea Bed after a backup import is accepted for v1 | Sravan, 6 Dec 2026 |
| pre-9 | Lottie markers come later; the Waiting on Sravan row stays, marked "later, not blocking release" | Sravan, 6 Dec 2026 |
| pre-9 | Deferred past v1: the bubble exclusion check, Clio riding the O4 wipe, G2's celebration bubbles, and the T2 → T4 / T4 → T3 / T3 → T1 morphs | Sravan, 6 Dec 2026 |
| pre-9 | "GitHub remote URL" removed from Waiting on Sravan: the repo is pushed | Sravan, 6 Dec 2026 |
| pre-9 | `CLIONA_URL` is `https://www.thecliona.com` (the official site, where the terms and conditions live); the privacy policy is `https://www.thecliona.com/privacy` (P1's privacy row opens `CLIONA_URL + "/privacy"`) | Sravan, 6 Dec 2026 |
| pre-9 | G1's win card states the goal in plain words in its existing sub and progress lines (same styles): the deadline moves from the progress line ("34 of 60 · 48 days left", mockup) to the target line ("60 hours by 12 dec · 48 days left"); hours goals say "no deadline". T4's card is unchanged (mockup, half width) | Sravan, 6 Dec 2026: "the goals aren't clear: what is it, till when" |
| pre-9 | Wardrobe and reveal draw our Clio: `addArt` takes `baseLottie` (kit change in `vendor/clio-cosmetics/src/assets/art.ts` and `src/render/Clio.tsx`); Cliocus passes `clio_neutral` held on its loop's first frame, drawn in the kit's fixed base box (350 × 328 at 175, 230; our Lotties are 350 × 328, so it fills it exactly). The orange placeholder body is removed (no Clio art → nothing drawn). Layer order is the catalog's: background · pet · back parts · Clio · outfit · expression · headwear · prop · emote. Jest now transforms `clio-cosmetics` (added to jest-expo's own `transformIgnorePatterns` allow-list) so its layer code is tested | Sravan, 6 Dec 2026 |
| pre-9 | The wardrobe and reveal Clio is `assets/lottie/clio_neutral.lottie` (its animation is identical to `assets/lottie/json/clio_neutral.json`, which the app loads; `segments.test.ts` checks every mood's pair), at (175, 230), 350 × 328 on the 700 canvas. The per-item positions are the x/y/w/h in `docs/cosmetics/catalog.cliocus.json` (all 24 items, copied from Cosmetics-Positions.md by the kit's catalog script), which Metro swaps in. The pet stays behind Clio as the catalog orders it | Sravan, 6 Dec 2026 |
| 10 | Tasks (v1.1) replace subjects: same table and ids; the subject chip/sheet become the task chip/sheet; all user text says "task". "general" (id 1) becomes "just focus" (no task). Old subjects become tasks with no goal and count as before | Sravan, 6 Dec 2026 |
| 10 | A task has: title (max 40), a goal (one of the user's 1 or 2 goals, default the win goal), rounds planned (1–4, default 1), rounds done, done_at, created_at, archived, deleted_at | Sravan, 6 Dec 2026 |
| 10 | A task is struck off only by the timer: rounds done reaches rounds planned through completed rounds on it. No manual tick. Failed and given-up rounds aren't a round done, but their minutes count toward the goal (DESIGN §1.1). Edit title, goal and rounds; delete. Lowering rounds never goes below rounds done; raising it on a struck task reopens it | Sravan, 6 Dec 2026 |
| 10 | Goal progress: a round counts toward its task's goal; "just focus" counts toward the first (win) goal; the second goal has no target and is tracked from its tasks' rounds; counting since the goal's created_at; old sessions (no task) count toward the first goal as today | Sravan, 6 Dec 2026 |
| 10 | Multi-round tasks show as dots (●●○○) | Sravan, 6 Dec 2026 |
| 10 | Tasks ship as v1.1, Phase 10, after Phase 9 | Sravan, 6 Dec 2026 |
| 10 | Tasks store the goal's kind, not its row id ("change goals" replaces goal rows); a task with no goal or an inactive kind counts toward the win goal. Migrated subjects get no round count (rounds_planned NULL: no dots, never struck) so an old subject isn't struck by its next round; editing one can give it a count | Claude, from Sravan's 6 Dec 2026 decisions (PHASES rule 2) |
| 10 | Rounds floor on an open task is rounds done + 1 (a strike only comes from a round, so "2 of 2" can't sit open); on a struck task it is rounds done | Claude, from Sravan's 6 Dec 2026 decisions (PHASES rule 2) |
| 10 | Task ids stay INTEGER (sessions and old ids must survive); the other kit record fields (updated_at, deleted_at, device_id, dirty) are added. Title max 40 replaces DESIGN §10.12's 20 for subject names; the open-task cap stays 12 (the old subject cap) | Claude, from Sravan's 6 Dec 2026 decisions (PHASES rule 2) |
| 10 | T6 (the task sheet) is the picker, component `TaskPicker`; `TaskSheet` is the add/edit sheet. TS1 has a done section: "today" (struck today), then "earlier" (struck before today, archived on the next open, and old archived subjects). Deleted tasks are soft-deleted: gone from TS1 and the picker, their rounds still count in S1 (under their title) and in goals | Claude, from Sravan's 6 Dec 2026 decisions (PHASES rule 2) |
| 10 | No new line bank for tasks in v1.1: T4's strike and TS1's empty state are fixed copy lines; `task_done` / `task_added` banks only if Sravan writes them | Claude, from Sravan's 6 Dec 2026 decisions (PHASES rule 2) |
| 10 | **Order changed:** Phase 10 (tasks) is built now, before Phase 9; Phase 9 stays untouched and unticked | Sravan, 6 Dec 2026 |
| 10 | Mockup over spec (CLAUDE.md rule 10), `design/Tasks Mobile UI.dc.html`: TS1 shows one card per goal with open tasks and a "done today" card; **no "earlier" list** (the mockup: "done today empties at midnight"; struck tasks are archived on the next open and stay in S1) | Claude, per the mockup |
| 10 | Mockup over spec: tapping a TS1 row opens the edit sheet (no long press); each row has a "start" chip that puts the task on the timer, skips a rest, starts a round and goes back to the timer. "delete" in the edit sheet deletes at once (the mockup has no confirm) | Claude, per the mockup |
| 10 | Mockup over spec: the empty state is Clio peeking over a speech card ("no tasks yet. i can't stack books for vibes.") with "add a task" at the bottom; no empty title. At 12 open tasks the + is disabled (no "full" line; the mockup has none) | Claude, per the mockup |
| 10 | Mockup over spec: T6 lists "just focus" then a labelled group per goal (rows with dots and a check); tap picks and closes. No "+ new task", no "use {name}". The top chip shows the dots (8) and stays 8 clear of the today chip; below 375 wide the today chip shows the duration only | Claude, per the mockup |
| 10 | Mockup over spec: T4's task line is a chip ("biochem · round 1 of 2" with dots). On a strike, Clio's line is "off the list. i didn't even have to nag." in place of the complete line (a milestone line still wins), and the top chip falls back to "just focus" at once (T4b note) | Claude, per the mockup |
| 10 | The add/edit sheet hides the goal chips for a user with one goal (nothing to choose). A migrated task (no round count) keeps none unless the rounds stepper is touched in edit | Claude (rule 7) |
| 10 | Backup v3's SQL (`readRows` / `writeRows`) lives in `src/db/backupRows.ts` so it can be tested on real SQLite; v1/v2 files become exactly the rows migration 3 makes of the same phone (tested) | Claude (rule 7) |
| pre-9 | The cosmetics kit is vendored at `vendor/clio-cosmetics` (no separate hosting, no GitHub tag); a kit code change means editing it there, deleting `node_modules/clio-cosmetics` and running `npm install` again | Sravan, 6 Dec 2026 |

---

## Log

One line per finished phase or per deviation (format: `YYYY-MM-DD · phase N · what happened`).

- 2026-10-25 · phase 0 · done. Expo SDK 58 (RN 0.88). tsc, jest, expo-doctor pass. Prebuild shows targetSdkVersion 36, applicationId cliocus.cliona.app; android/ios removed again.
- 2026-10-25 · phase 0 · the SDK 58 template puts its example code in src/ (src/app, src/components, src/hooks, src/constants, src/global.css); deleted those instead of root app/components/…. Also deleted the template's AGENTS.md because it says routes live in src/app, which contradicts `docs/spec/03-repo-layout.md`.
- 2026-10-25 · phase 0 · `npx expo install … -- --save-dev` put jest, jest-expo and @types/jest under dependencies; moved them to devDependencies with the same versions. package.json name set to cliocus. Prebuild rewrote the android/ios scripts to expo run:*; put back the template's expo start --android/--ios.
- 2026-10-25 · phase 0 · create-expo-module made no view/example files, only src/ (module, types, web stub); deleted src/ and kept expo-module.config.json, android/, ios/.
- 2026-10-25 · phase 0 · LottieView has no accessibilityLabel prop, so ClioAnim wraps it in a View with the label.
- 2026-10-25 · phase 0 · usePalette(theme = 'system') takes the theme setting as an argument for now; Phase 2 switches it to read the settings store (marked // PHASE 2).
- 2026-10-25 · phase 0 · DESIGN.md and assets/clio/*.png were not in the repo. registry.ts requires the PNGs, so Metro won't bundle until Sravan adds them.
- 2026-10-25 · phase 1 · done. 5 suites, 27 tests green; tsc passes.
- 2026-10-25 · phase 1 · TypeScript 6 defaults `types` to [], so tsc couldn't see jest globals; added `"types": ["jest"]` to tsconfig.json.
- 2026-10-25 · phase 1 · Phase, TimerState, EngineSettings live in core/types.ts (with Pending); engine.ts imports and re-exports them, rest of engine.ts is the `docs/spec/10-timer-engine.md` code verbatim.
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
- 2026-12-05 · phase 2 · the sound files weren't played here (no phone); if either fails to load or sounds distorted, convert to 16-bit 44.1 kHz WAV and log it (`docs/spec/21-update-1-dec-2026.md` (21.5)). A missing file makes `sound.ts` skip silently.
- 2026-12-05 · phase 2 · `appState.ts` compares the native screen-off time with real `Date.now()`, while the leave itself is stamped with `now()` (the dev clock), so the dev clock offset can't make a lock look like a leave.
- 2026-12-05 · phase 2 · removed every PNG use (registry, ClioAnim fallback, ClioStill) per Sravan; `assets/clio/*.png` stay in the repo but nothing loads them.
- 2026-12-05 · phase 3 · done. tsc passes; jest 9 suites, 85 tests green (new: `placeBooks`, `restRow`). `npx expo export --platform android` bundles. BookStack (stack, rest, toppled; hop, filing, topple, restore), T3 rest panel fade, T5 fades after the topple, subject and menu sheets, BackHeader, stub pages, keep-awake, app-wide reduce motion. On-phone checks are on the Review list.
- 2026-12-05 · phase 3 · dark mode needed no screen changes: every paper screen already reads `usePalette()`; a grep finds no hex or rgba outside `theme.ts`.
- 2026-12-05 · phase 4 · done. tsc passes; jest 9 suites, 88 tests green (new: goal check milestone line, win, no goal). `npx expo export --platform android` bundles. TealScreen + bubbles, SpeechCard, ChoiceCard, CheckBadge, Segmented, Stepper, Field; O1–O4 and the goal editor; G1 (missed / won states, dev long-press +1 day); G2; real goal check in the timer store; onboarding redirect. On-phone checks are on the Review list.
- 2026-12-05 · phase 4 · the Android date picker is `DateTimePickerAndroid.open` from `@react-native-community/datetimepicker` (already installed); no package added.
- 2026-12-05 · phase 3 · menu row icons are copied from the mockup's inline SVGs (as the other icons) rather than lucide's BarChart3 / Target / SlidersHorizontal / MessageCircle, which draw differently.
- 2026-12-05 · phase 5 · done. tsc passes; jest 9 suites, 89 tests green (new: `miniBook`). `npx expo export --platform android` bundles. Heatmap, SubjectBars, MiniStack, ShelfRow; S1 with the range switch, empty state and the pinned peek. On-phone checks are on the Review list.
- 2026-12-05 · phase 6 · done. tsc passes; jest 10 suites, 92 tests green (new: backup file round-trip and checks). `npx expo export --platform android` bundles. Toggle, SettingsGroup/SettingsRow, SelectRow (pull-down sheet), inline Segmented, ReplaceSheet; P1 with all five groups and the notifications-off row; `src/core/backup.ts` + `src/db/backup.ts` (export via share sheet, import via picker → confirm → one transaction → timer reset → stores reloaded). No package added (expo-file-system, expo-sharing, expo-document-picker, expo-constants were already installed). On-phone checks are on the Review list.
- 2026-12-05 · phase 6 · expo-file-system's `File.write` is async in SDK 58 (`await file.write(text)`), and the picked file is read with `new File(uri).text()` (rule 6).
- 2026-12-05 · phase 5 · RN 0.88's ScrollView ref type is `ScrollViewInstance` (not `ScrollView`); used it for the shelf's `scrollToEnd` (rule 6).
- 2026-12-05 · phase 7 · done. tsc passes; jest 13 suites, 133 tests green (new: streak, achievements (all 17 + catalog keys), uuid (RFC vectors), backup v2, the timer store's progress hook). `npx expo export --platform android` bundles. Migration 2, `core/streak.ts`, `core/achievements.ts`, `store/progress.ts`, `onAchievement` stub; daily goal on G1 and P1, streak on T1 and S1. On-phone checks are on the Review list.
- 2026-12-05 · phase 8 · done. tsc passes; jest 15 suites, 141 tests green (new: reveal text clean/spicy, wardrobe goals, the 24 bundled art files, the Metro catalog swap, the achievement sink). `npx expo export --platform android` bundles with the kit. Kit installed from the local folder, `addArt` exported, art script, `initCosmetics` + `CosmeticsProvider`, `reportAchievement` with the copy text, wardrobe page and menu row, reveals held during focus.
- 2026-12-05 · phase 8 · **A new dev build is needed**: `npx expo install expo-crypto` (the kit's only native peer Cliocus lacked); Reanimated, worklets, svg, sqlite, file-system, font and lottie were already installed. The kit's own deps (fflate, uuid, @expo-google-fonts/outfit) came in with it. Reanimated is imported by the kit only, never by Cliocus code.
- 2026-12-05 · phase 8 · the kit's own bundled art (5 starter SVGs, 2 background JSONs) is still in the bundle next to ours; the same file names, so ours replace them in `addArt`. Small duplicate, left as is.
- 2026-12-05 · phase 8 · the kit keeps its own database (`clio_cosmetics.db`: owned items, equipped look, reveals). Cliocus's backup doesn't include it: after an import, prizes come back on the next start (achievements are re-reported) but the equipped look resets to Sea Bed.
- 2026-12-06 · pre-phase 9 · kit vendored: the kit repo's working tree (with the `addArt` export and Sravan's uncommitted changes) copied to `vendor/clio-cosmetics/` without node_modules, .git, `.env` (the kit's Supabase upload key, git-ignored there), `dev/generated` and caches; the kit repo itself was not touched. Dependency is `file:./vendor/clio-cosmetics`. tsc, jest (15 suites, 141 tests) and `npx expo export --platform android` pass; the exported bundle has all 24 Cliocus catalog ids and none of the 22 kit-only ones; `scripts/build-cosmetics-art.mjs` regenerates an identical file (it reads only `assets/cosmetics/art`).
- 2026-12-06 · pre-phase 9 · `CLIONA_URL` is now `https://www.thecliona.com` (config, spec 04, Decisions); the menu row, P1's "talk to clio" row and T4's note all read it. Every other `cliona.app` hit outside `design/` is the Android package name `cliocus.cliona.app`, left as is. Privacy row now opens `https://www.thecliona.com/privacy` (was `/timer-privacy`).
- 2026-12-06 · pre-phase 9 · first EAS dev build failed at `:app:checkDebugAarMetadata`: the SDK 58 modules (expo-ui, asset, router, sqlite, notifications …) and Compose 1.12 need compileSdk 37. `compileSdkVersion` is now 37 (app.json, spec 19); `targetSdkVersion` stays 36 (Play rule is 36 or higher), so runtime behaviour is unchanged.
- 2026-12-06 · fix · T5 loop. Store-level tests (give up → go again stays in focus with pending cleared; give up → restart → go again) passed **before** any change: the store, engine and hydrate never re-create a gave-up record, and only the give-up sheet's confirm makes outcome `cancelled`. Two real defects found and fixed: (1) the root layout's pending watcher pushed T5 again whenever the path wasn't `/left`, so menu → wardrobe / stats / goals / settings or the today chip from T5 stacked a fresh T5 on top (each one replays "Clio on book 1, then the topple"). Now each pending record is pushed once (`src/core/pendingRoute.ts`, tested); pages opened from T4/T5 return to it with their back button, and only the timer screen re-shows it. (2) The give-up confirm wasn't tied to a round: the sheet now holds the round's session id, closes when that round ends, and `giveUp(now, sessionId)` ignores a confirm from an older round (test fails before the fix).
- 2026-12-06 · fix · timer flow. Traced start, pause, resume, focus end (open and closed), automatic rest, long rest, go again, skip rest and done for now in the engine and store: no state that never advances. Settings save and apply as specced (focus length changes T1's digits at once when idle; rest, long rest and "long rest after" apply from the next phase); nothing in the store blocks them during a round. What blocked editing on the phone was the T5/T4 bounce fixed above (menu → settings or goals from T4/T5 was covered by T4/T5 at once). Real engine bug fixed: `nextRestIsLong` used `(roundsDone + 1) % roundsBeforeLong === 0`, so lowering "long rest after" mid-session below the rounds done skipped the long rest (and T1 read "round 4 of 3"); now `>=` (test fails before), and T1's round number is capped at the total.
- 2026-12-06 · fix · goals. Every tap path traced (menu → goals; "change goals" → O2 → O3 → save → back to G1; G2 "set the next one" → editor → save → timer): the code saves and returns correctly; on the phone they were broken by the T4/T5 bounce fixed above (any page opened while a round-done or left screen was owed was covered at once). G1's win card now says the goal in plain words in its existing lines: "50 hours · no deadline" or "60 hours by 12 dec · 48 days left" (1 day left / last day / date passed), and "34 of 60 hours done". T4's half-width goal card already reads "34 of 60 hours" as in the mockup; left as is.
- 2026-12-06 · fix · smoothness. Checked: Clio's hover, tilt, glow, shadow, hop and crossfade, sheets, fades and the book slide/topple all use the native driver; only a book's height (over 6 books), the toggle, segmented widths and goal bars run on JS (layout props). Lotties use the default (hardware) render mode; the timer bar sets its width without re-rendering. Real cost found: the 1 s clock re-rendered the whole timer screen, and every render rebuilt the stack's and ClioStage's Animated interpolation nodes, so the native graph was re-attached once a second while Clio hovered. `BookStack` is now `memo` and ClioStage's shadow/glow/lines nodes are made once; nothing looks or moves differently. No gear in our code: the top bar's right side is the today chip, P1's icon is sliders; the gear in the recording is Expo's dev-menu button (dev builds only).
- 2026-12-06 · pre-phase 9 · wardrobe Clio (item 2) not started: the per-item positions JSON isn't in the repo (Waiting on Sravan).
- 2026-12-06 · pre-phase 9 · roasts: no roast file new or changed since HEAD; `content/leave-roasts.en.json` and `docs/roasts-leave.md` agree (50 lines, same ids and text, none over 140 characters, `{minutes}` the only slot). Nothing changed.
- 2026-12-06 · pre-phase 9 · `content/lines.final.json` does not exist; the starter bank stays.
- 2026-12-06 · fix · focus length "stuck at 25". Traced P1's row → `useSettings.update` → `setSetting` (JSON text, parsed back as a number) → `applyFocusLength` (idle only) → T1's digits (`t.phasePlannedS`) → hydrate. New store tests (fake DB that keeps settings as JSON text): changed while idle → 45:00 at once and after a restart; during focus → the round keeps 25, the next uses 45; during rest → applies after skip rest and to the next round; behind an owed T5 → T1 shows the new length. All passed before any change: no store or db bug. Real causes on the phone: the T4/T5 bounce (fixed in 961e01b) covered P1 whenever a record was owed, and the pull-down sheet took over a touch after 4 dp of downward drift (below Android's ~8 dp tap slop), cancelling the option row's press so the pick did nothing. The sheet's drag now starts past 12 dp; dragging it closed works as before.
- 2026-12-06 · fix · wardrobe blob. The flat orange shape was the kit's `PlaceholderBase` (`vendor/clio-cosmetics/src/render/Clio.tsx`), drawn in Clio's base slot because Cliocus never gave the kit a Clio (`addArt` had no `base`, and the kit's `BASE_SVG` is null). Not from the catalog (no body item), not from the item cards (they draw only each item's art), not baked into the backgrounds (desk fort and parking lot have no orange; seabed's one orange fill is an 83 × 58 piece in its bottom-right corner). The kit now takes a still Lottie for the base and Cliocus passes `clio_neutral` on its first loop frame; the placeholder is gone, so the wardrobe, its preview and the reveal show our Clio. `npm install` alone didn't refresh the copy in `node_modules` (same kit version): delete `node_modules/clio-cosmetics` first (docs updated). Item positions come from `docs/cosmetics/catalog.cliocus.json` (the per-item positions, all 24 items).
- 2026-12-06 · pre-phase 9 · positions: Sravan confirmed Clio = `clio_neutral.lottie` at (175, 230); the per-item positions are already in `catalog.cliocus.json` (no separate file needed). "Positions JSON" removed from Waiting on Sravan; no code change.
- 2026-12-06 · docs · tasks (v1.1) planned: `.T` subsections in specs 06, 08, 11, 13, 14, 16, 17, 18; `docs/phases/phase-10.md`; `docs/tasks-design-brief.md` for the TS1 mockup. No app code.
- 2026-12-06 · phase 10 · built before Phase 9 at Sravan's request (Phase 9 untouched, unticked). Mockup: `design/Tasks Mobile UI.dc.html` (TS1, add/edit sheet, T1 chip and T6, menu row, T4a/T4b, T5, 360-wide), read from source.
- 2026-12-06 · phase 10 · done. tsc passes; jest 20 suites, 192 tests green (new: migration 3 on a real v2 SQLite database via `node:sqlite`, task rules, store task flows, goal hours by task, backup v3 round trip and v1/v2 imports on real SQLite). `npx expo export --platform android` bundles. Commits by group: data, logic, store, goals, TS1, T1 chip/T6, T4 line, S1, backup. No package, app.json or native change: **no new dev build needed** (JS reload).
- 2026-12-06 · phase 10 · spec `.T` subsections (06, 11, 13, 16, 17, 18) corrected to the mockup; each difference is in the Decisions log. The test DB adapter is `src/db/testing/nodeDb.ts` (tests only; any file under `__tests__` runs as a test, so helpers live outside it).
- 2026-12-06 · fix · first preview (release) build failed at "Bundle JavaScript": `app.json` had the template's `web.output: "server"`, so `expo export:embed` also exported a web server bundle, which pulls `lottie-react-native`'s web file and its missing `@lottiefiles/dotlottie-react`. Dev builds never bundle JS, so it never showed. Removed `output` (no web target, no API routes); the Android release bundle now builds locally. JS-only config, no native change.
