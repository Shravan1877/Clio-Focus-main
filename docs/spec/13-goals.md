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
