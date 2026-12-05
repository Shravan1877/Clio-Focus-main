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
