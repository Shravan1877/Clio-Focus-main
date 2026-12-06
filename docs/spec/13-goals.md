# Cliocus spec · part 13 · goals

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

## 13.T Goal progress by task (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

A finished round's minutes count toward **the goal of the task it ran on**:
- task `goal_kind` = the win goal's kind → the **win goal** (first goal);
- task `goal_kind` = the second goal's kind → the **second goal** (no target; tracked hours only);
- no task ("just focus", id 1), a task with `goal_kind` NULL (every migrated subject), or a task whose `goal_kind` is no longer an active goal → the **win goal**, so nothing is wasted.
- As before: every finished round counts (completed, `left`, `cancelled`; DESIGN §1.1), from the goal's `created_at` (and, for exam goals, up to the end of `target_date`). Deleted tasks still count (their rounds happened).
- Old data: every session before Phase 10 is on a migrated task (goal NULL) or "general", so the win goal's number doesn't change.

Tasks store the goal's **kind**, not its row id: "change goals" closes the old goal rows and inserts new ones (13), so a row id would break on every edit. Re-picking a kind later reconnects its tasks.

Pure: `goalHours(goal, sessions, tasks, activeKinds) → hours` in `src/core/goals.ts` (replaces `progressHours` for the win goal and is used for the second goal). `goalCheck` in the timer store and G1 call it. Tests (`src/core/__tests__/goals.test.ts`):
1. Old data (no tasks, all on id 1 or goal NULL): equals today's `progressHours`.
2. "just focus" rounds count toward the win goal only.
3. A task on the second goal: counts toward the second goal, not the win goal.
4. A task whose kind isn't an active goal: counts toward the win goal.
5. Failed and given-up rounds count their minutes; running rounds don't.
6. Exam goal: rounds after the end of `target_date` don't count; before `created_at` don't count.
7. A deleted task's rounds still count.

G1: the second goal's card keeps its look; its second line becomes `goals.trackedHours` ("{h} hours so far") instead of "tracking, no target" (the card is the only place the second goal shows).

## 13.T2 Task rules (v1.1, `src/core/tasks.ts`, pure)

A task is struck off **only by the timer**: when its `rounds_done` reaches `rounds_planned` through completed rounds run on it. No manual tick.

- `TaskRow`: `{ id, title, goalKind, roundsPlanned (1..4 | null), roundsDone, doneAt, createdAt, archived, deletedAt }`.
- `isOpen(t)`: id ≠ 1, `doneAt` null, not archived, not deleted.
- `afterCompletedRound(t, endedAt) → { roundsDone, doneAt, struck }`: `roundsDone + 1`; struck when `roundsPlanned` is set and `roundsDone + 1 >= roundsPlanned` (and it wasn't struck yet). Id 1 → unchanged.
- `plannedRange(t) → { min, max } | null`: never below rounds done (Sravan's rule). Open task: `min = roundsDone + 1` (a strike comes only from a round, so "2 of 2" can't sit open), `max = 4`. Struck task: `min = roundsDone` (stays struck), `max = 4`; any value above `roundsDone` reopens it. `null` when `min > 4` (e.g. a migrated task with 4+ rounds done): the rounds stepper is hidden and it keeps no round count.
- `applyEdit(t, { title?, goalKind?, roundsPlanned? }, now)`: title trimmed, 1–40 characters, else rejected; `roundsPlanned` clamped to `plannedRange`; on a struck task, `roundsPlanned > roundsDone` reopens it (`doneAt` null, `archived` false). An edit never strikes a task.
- `dots(done, planned) → boolean[]` (`[true, true, false, false]` → `●●○○`); `[]` when `planned` is null.
- `groupTasks(tasks, activeGoals, todayStart) → { groups: { kind, tasks }[], doneToday }` (as built: no `earlier`, the mockup's done list is today only; empty goal groups are left out): open tasks by goal (win goal first; NULL or inactive kind → win goal's group; oldest first), struck today, then struck before today or archived (newest first). Deleted tasks never appear.

Tests (`src/core/__tests__/tasks.test.ts`): a 1-round task strikes on its first completed round; a 3-round task after the third, not before; id 1 never changes; a task with no round count never strikes; lowering planned clamps to done + 1 on an open task and to done on a struck one; a migrated task with 5 rounds done gets no stepper; raising planned on a struck task reopens it; an edit never strikes; title trimming and the 40 limit; dots for 0/1/4 and null; grouping (win goal first, NULL and inactive kinds under the win goal, done today vs earlier, deleted hidden).

## 13.D Goal deadlines (Sravan, 6 Dec 2026; built)

Replaces the "win target", `checkGoal` time check and "Missed" rules above (the by-task rules in 13.T stay).

- **One model.** A goal = kind + `target_hours` (5–500, step 5) + optional `deadline` (YYYY-MM-DD; the goal ends at the end of that local day). Old `hours` goals = no deadline; old `exam_date` goals = their `target_date` as the deadline. **Both** picked goals get a target in O3 / the editor. A second goal from before (target NULL) is **tracked only** (can't be won or fail) until the editor gives it one.
- **Status** (pure, `goalStatus` in `src/core/goals.ts`): `tracked` (no target) · `won` (`won_at` set, or hours ≥ target; never flips back) · `failed` (`failed_at` set, or the deadline day is over short of the target; stays failed) · `active`. Hours are `goalHours` (13.T), counted from `created_at` up to the end of the deadline day, so reaching the target counts only by rounds started in time. A focus round still running (or paused) that started before the deadline's end holds the verdict until it ends.
- **When it's checked** (`evaluateGoals(now, openRoundStartedAt)` in `src/db/goals.ts`, records new `won_at` / `failed_at`): after every round ends (completed, left, given up), at the end of `hydrate`, on every return to the app, on opening G1 and on G1's dev time-travel.
- **After a completed round** `checkGoal` runs for **the goal the round counted toward** (`goalOfTask`), either goal: a win (`justWon`, → G2 via T4's button) or a 25/50/75 milestone. A won or failed goal gets neither. A win recorded by a check outside a completed round (e.g. a left round's minutes) shows on G1 only (no G2).
- **Editing** (`saveGoals(drafts)`, plan `planGoalSave`): an active or tracked goal of a picked kind is edited in place (same row and `created_at`, hours carry on; a changed target resets `last_milestone`). A won or failed goal is closed and a new one starts from now ("set the next one" / "try again": **restart from now**, its hours start at 0). Unpicked kinds close. A deadline must be at least tomorrow (`minDeadline`), or the one the goal already has.
- **G1 failed state**: the target line ends " · date passed", Clio's reply is a `goal_missed` line, primary "set the next one", a quiet "try again" under it; opening G1 sets `missed_seen`. It stays until the user acts. No notification.
- Tests: `src/core/__tests__/goals.test.ts` (boundaries, no deadline, deadline changed, both goals, failed stays failed, editor plan), `goalsDst.test.ts` (Europe/London DST days, run in a child jest), `src/db/__tests__/migration4.test.ts`.
