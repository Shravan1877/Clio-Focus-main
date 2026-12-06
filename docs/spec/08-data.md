# Cliocus spec · part 08 · data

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

Migration 2 (Phase 7): streak days, freezes and achievements, one record per event. Columns follow the cosmetics kit's record rules (its `CLAUDE.md` §7: `id`, `app`, `kind`, times, `deleted_at`, `device_id`, `dirty`, local day). Ids are UUIDv5 under `ID_NAMESPACE` (`src/config.ts`, the kit's namespace): `<kind>:<day>` for streak events, `achievement:<key>` for achievements (the kit's id).
```sql
CREATE TABLE streak_events (
  id TEXT PRIMARY KEY, app TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('day_hit','freeze_earned','freeze_used')),
  local_day TEXT NOT NULL, goal_min INTEGER,   -- goal_min: the daily goal when the day was hit
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER,
  device_id TEXT NOT NULL, dirty INTEGER NOT NULL DEFAULT 1,
  UNIQUE (kind, local_day));
CREATE TABLE achievements (
  id TEXT PRIMARY KEY, app TEXT NOT NULL, kind TEXT NOT NULL DEFAULT 'achievement',
  key TEXT NOT NULL UNIQUE, local_day TEXT NOT NULL,
  created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER,
  device_id TEXT NOT NULL, dirty INTEGER NOT NULL DEFAULT 1);
```

Settings keys and defaults (`src/db/settings.ts` returns a typed `Settings` object, filling defaults for missing keys):

| Key | Type | Default |
|---|---|---|
| `onboarded` | bool | false |
| `helloSeen` | bool | false |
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
| `dailyGoalMin` | int | 50 (options `DAILY_GOAL_OPTIONS`: 25 / 50 / 75 / 100 / 150) |
| `deviceId` | string | `''`; the settings store makes a UUIDv4 on the first load |

Repo functions (all `async`, all take/return plain objects with camelCase fields):
- `sessions.ts`: `createSession({startedAt, plannedS, subjectId}) → id` (sets tz offset, outcome running) · `finishSession(id, outcome, focusedS, endedAt)` · `reopenSession(id)` (outcome running, ended_at null, excuse_used 1) · `getSession(id)` · `listSessions(fromMs, toMs)` (outcome ≠ running) · `lastFinishedSession()` · `countSessions()` · `countCompleted()` · `sumFocusedSince(ms)` (outcome ≠ running) · `focusedToday(now)` · `countCompletedToday(now)` (outcome completed, ended since local midnight) · `setSessionSubject(id, subjectId)` (moves a running round to another subject)
- `leaves.ts`: `addLeave(sessionId, leftAt, backAt, counted)` · `uncountLastLeave(sessionId)` · `countLeavesToday(now)` (counted = 1)
- `goals.ts`: `activeGoals()` (closed_at null) · `winGoal()` · `replaceGoals(kinds[], winKind, target, now)` (closes old active goals, inserts new) · `setWon(id, at)` · `setMilestone(id, m)` · `setMissedSeen(id)`
- `subjects.ts`: `listSubjects()` (archived 0) · `addSubject(name, now) → id` · `getSubject(id)` · `renameSubject(id, name)` · `archiveSubject(id)` (never id 1)
- `settings.ts`: `getSettings()` · `setSetting(key, value)`
- `bags.ts`: `getBag(key)` · `getAllBags()` (lineService keeps the bags in memory, since `pickLine`'s bag IO is synchronous) · `saveBag(key, remaining[], lastShown)`
- `timerState.ts`: `loadTimerState(settings)` (returns `initialState` if no row; fills fields added since the row was saved) · `saveTimerState(state)`
- `progress.ts`: `listStreakEvents()` · `addStreakEvent({kind, day, at, deviceId, goalMin?})` · `listAchievementKeys()` · `addAchievement({key, day, at, deviceId})` (inserts are `OR IGNORE`: a repeat is a no-op)
- `backup.ts`: `docs/spec/14-backup.md`

Streaks and achievements: pure rules in `src/core/streak.ts` and `src/core/achievements.ts`; `src/store/progress.ts` (`useProgress`: `streak`, `freezes`, `check(now)`) records new hit days (today and yesterday only), freezes earned / used and new achievements, and hands each new key to `onAchievement(key)` (`src/services/achievements.ts`). The timer store calls `check` after a round completes, fails or is given up, and at the end of `hydrate`; the settings store after a daily goal change.

"Today" = from local midnight (`new Date(now); setHours(0,0,0,0)`) to now.

## 8.T Tasks (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

Tasks **replace subjects**: same table, same ids, same session link. "general" (id 1) becomes the no-task row, shown as "just focus" (`copy.tasks.none`); it is never listed as a task, never struck, never edited or deleted.

Migration 3 (one transaction, like every migration):
```sql
ALTER TABLE subjects RENAME TO tasks;                 -- sessions' REFERENCES follow the rename
ALTER TABLE tasks RENAME COLUMN name TO title;
ALTER TABLE tasks ADD COLUMN goal_kind TEXT CHECK (goal_kind IN ('exams','studies','biz','work'));  -- NULL = no goal
ALTER TABLE tasks ADD COLUMN rounds_planned INTEGER;  -- 1..4; NULL = no round count (migrated subjects)
ALTER TABLE tasks ADD COLUMN rounds_done INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN done_at INTEGER;         -- set when struck off by the timer
ALTER TABLE tasks ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN deleted_at INTEGER;      -- soft delete
ALTER TABLE tasks ADD COLUMN device_id TEXT NOT NULL DEFAULT '';
ALTER TABLE tasks ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
ALTER TABLE sessions RENAME COLUMN subject_id TO task_id;
UPDATE tasks SET updated_at = created_at;
UPDATE settings SET key = 'taskId' WHERE key = 'subjectId';
CREATE INDEX idx_sessions_task ON sessions(task_id);
```
- Existing rows keep their id, title, `created_at` and `archived`; they get `goal_kind` NULL, `rounds_planned` NULL, `rounds_done` 0. Their sessions are untouched, so stats and goal numbers don't change (`docs/spec/13-goals.md` 13.T).
- Ids stay `INTEGER` (sessions point at them, and old ids must survive). The other kit record fields (`updated_at`, `deleted_at`, `device_id`, `dirty`) are added; `app` and `kind` aren't needed for a table only Cliocus has. `device_id` is filled from settings on write; migrated rows keep `''`.
- Settings key `subjectId` → `taskId` (default 1 = "just focus"). If the current task is struck, deleted or archived, the timer falls back to 1.
- A title is trimmed, 1–`TASK_TITLE_MAX` (40) characters. Open tasks (not struck, not archived, not deleted, id ≠ 1) are capped at `TASK_OPEN_MAX` (12, the old subject cap). Both go in `src/config.ts` (`SUBJECT_NAME_MAX` and `SUBJECT_MAX` are removed).

Repo `src/db/tasks.ts` (replaces `subjects.ts`; all `async`, camelCase objects):
- `listTasks()` (deleted_at NULL, id ≠ 1; open and done) · `getTask(id)` (also deleted ones, for stats and T4)
- `addTask({ title, goalKind, roundsPlanned }, now, deviceId) → id`
- `editTask(id, { title?, goalKind?, roundsPlanned? }, now)`: applies `applyEdit` (`src/core/tasks.ts`); raising `roundsPlanned` above `roundsDone` on a struck task reopens it (`done_at` NULL, `archived` 0)
- `deleteTask(id, now)`: sets `deleted_at` (never id 1). Its sessions keep `task_id`.
- `archiveTask(id, now)` · `archiveStruckBefore(dayStartMs, now)`: tasks struck before today are archived (run in `hydrate`); migrated archived subjects are already archived
- `countRound(id, endedAt) → TaskRow`: in the same transaction as the round's `finishSession(…, 'completed', …)`: `rounds_done + 1`, and if `rounds_planned` is set and reached, `done_at = endedAt` (strike). Never for id 1. Failed rounds (`left`, `cancelled`) never call it.
- `sessions.ts`: `createSession({ startedAt, plannedS, taskId })`; `setSessionSubject` → `setSessionTask(id, taskId)`; `listSessions` rows carry `taskId`.

Backup: `docs/spec/14-backup.md` 14.T (version 3).

## 8.D Migration 4 · goal deadlines (Sravan, 6 Dec 2026; built)

The `goals` table is rebuilt (SQLite can't drop `target_kind`'s CHECK in place); every row, id, date, `won_at`, `closed_at`, `last_milestone` and `missed_seen` is kept:

```sql
CREATE TABLE goals (id INTEGER PRIMARY KEY, kind TEXT NOT NULL CHECK (kind IN ('exams','studies','biz','work')),
  is_win INTEGER NOT NULL DEFAULT 0, target_hours REAL,   -- NULL: tracked only
  deadline TEXT,                                          -- YYYY-MM-DD local; NULL: no deadline
  created_at INTEGER NOT NULL, won_at INTEGER, failed_at INTEGER, closed_at INTEGER,
  last_milestone INTEGER NOT NULL DEFAULT 0, missed_seen INTEGER NOT NULL DEFAULT 0);
```

`exam_date` rows: `target_date` → `deadline`; `hours` rows and second goals: `deadline` NULL; `failed_at` NULL (the first check sets it). `goals.ts` now: `activeGoals()` · `winGoal()` · `lastWonGoal()` · `goalsWithHours(now)` · `saveGoals(drafts, now)` (replaces `replaceGoals`) · `setWon` · `setFailed` · `setMilestone` · `setMissedSeen` · `loadGoalHours` · `evaluateGoals(now, openRoundStartedAt)` (13.D).
