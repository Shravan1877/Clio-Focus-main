Read: `docs/spec/06-ui-components.md`, `docs/spec/08-data.md`, `docs/spec/11-timer-store.md`, `docs/spec/13-goals.md`, `docs/spec/14-backup.md`, `docs/spec/16-clio-lines.md`, `docs/spec/17-screens.md`, `docs/spec/18-copy.md`, `docs/spec/21-update-1-dec-2026.md` (each file's `.T` subsection is this phase), and the TS1 mockup in `design/`.

## Phase 10 — Tasks (v1.1)

Planned as **v1.1, after Phase 9**; **built before Phase 9** at Sravan's request (6 Dec 2026, PHASES.md Decisions log). Phase 9 is untouched. Tasks replace subjects: a task is a subject with a goal and a round count, struck off only by the timer. Decisions: PHASES.md Decisions log, "Sravan, 6 Dec 2026".

- [x] 10.0 **Design check (blocking).** Look in `design/` (`Focus Timer Mobile UI.dc.html` or a new file next to it) for TS1 markup: the task list with goal groups and round dots, the add/edit sheet, T1/T6 with the task chip, T4 with the task line and strike, the empty state. **If it isn't there, STOP** and tell Sravan to make the mockup from `docs/tasks-design-brief.md` in Claude Design and put it in `design/`. CLAUDE.md rule 10: the UI follows `design/` strictly; nothing in this phase may be built from the written spec alone. Once it's there, read its markup and CSS before 10.5–10.8.
- [x] 10.1 **Data.** Migration 3 (`docs/spec/08-data.md` 8.T): subjects → tasks (columns added, ids kept, id 1 = "just focus"), sessions `subject_id` → `task_id`, settings `subjectId` → `taskId`. `src/db/tasks.ts` replaces `subjects.ts` (add, edit, delete, archive, `archiveStruckBefore`, `countRound`); `setSessionTask`. `TASK_TITLE_MAX` 40 and `TASK_OPEN_MAX` 12 in `src/config.ts`. Test the migration on a copy of a v1 database shape (subjects and sessions survive, ids unchanged).
- [x] 10.2 **Pure logic and tests.** `src/core/tasks.ts` (`docs/spec/13-goals.md` 13.T2) with `tasks.test.ts`.
- [x] 10.3 **Timer store wiring** (`docs/spec/11-timer-store.md` 11.T): current task, `task_id` on the round, `countRound` after a completed round, nothing for failed rounds, `pending.task` for T4, fall back to "just focus" after a strike; store tests listed there.
- [x] 10.4 **Goal progress** (13.T): `goalHours` by task goal; "just focus", goal NULL and inactive kinds count toward the win goal; the second goal tracked from its tasks; tests listed there (old data first: the win goal's number must not change).
- [x] 10.5 **TS1 `/tasks`** (17.T): groups by goal with RoundDots, done (today, earlier), add (+) → `TaskSheet`, edit, delete on long press, tap to select → back to the timer, empty state. Menu row `tasks` (T7) and T6's `tasks.manage`. Components per 6.T (`RoundDots`, `TaskRow`, `TaskSheet`, `TaskPicker`, `TaskChip`).
- [x] 10.6 **T1 chip and T6**: the top bar chip shows the current task or "just focus"; T6 becomes the task sheet.
- [x] 10.7 **T4 line**: "task: 1 of 2 rounds" with dots; the strike line on the round that finishes it. T5 unchanged.
- [x] 10.8 **S1 "by task"** (archived and deleted included) and G1's second-goal hours line.
- [x] 10.9 **Backup version 3** (`docs/spec/14-backup.md` 14.T); v1 and v2 files still import, their subjects as tasks.
- [x] 10.10 **Copy** (`docs/spec/18-copy.md` 18.T): the new keys in `src/copy.ts`; every user-facing "subject" becomes "task". No new line bank (16.T) unless Sravan's lines are in the repo.
- [x] 10.11 `npx tsc --noEmit`, `npx jest`, `npx expo export --platform android`. All pass. Tick this file and Status, add a Log line, copy the Review list below into PHASES.md, commit (`phase 10: tasks`), stop.

**Review list (add, don't stop; corrected to what was built from the mockup):**
- Update from v1 (install the v1.1 build over v1 with data): every old subject is a task with no goal and no dots; "general" shows as "just focus"; stats, the shelf and the win goal's hours are the same numbers as before.
- Add a task "biochem" for the second goal, 2 rounds: TS1 shows it in that goal's card with ○○. Complete a round on it: T4's chip reads "biochem · round 1 of 2" (●○, the dot pops). The second round: Clio says "off the list. i didn't even have to nag.", the title is struck, the task moves to "done today", and the top chip goes back to "just focus".
- Leave or give up a round on a task: T5 has no task line; the dots don't change; the minutes still show in today and on the goal.
- A "just focus" round counts toward the win goal on G1; a round on the second goal's task shows in that goal's "hours so far" (G1 and the TS1 card header).
- Edit (tap a row): lower rounds below rounds done (it stops at done + 1); raise rounds on a struck task (it reopens). "delete" in the edit sheet: gone from TS1 and T6, its minutes stay in S1 and the goals.
- "start" on a row: that task goes on the timer and a round starts (from rest too).
- Next day: yesterday's struck tasks are gone from "done today" (archived; still in S1).
- 12 open tasks: the + is greyed out.
- S1 "by task" includes archived and deleted tasks. Export then import (v3), and import an old v2 file: tasks, dots and numbers come back.
- TS1, the task sheet, T1's chip, T6 and T4's line match the mockup in light and dark; long titles (40 characters) don't break the chip, T6 or the rows; on a 360-wide phone the today chip reads "2h 30m" without "today".
- The add sheet rides above the keyboard (title field focused) and scrolls on a small phone.
