import { getDb } from './db';

// index + 1 = version. Never edit an old migration; add a new one.
export const migrations: string[] = [
  `CREATE TABLE subjects (
     id INTEGER PRIMARY KEY, name TEXT NOT NULL, created_at INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0);
   INSERT INTO subjects (id, name, created_at) VALUES (1, 'general', 0);

   CREATE TABLE sessions (
     id INTEGER PRIMARY KEY,
     started_at INTEGER NOT NULL,
     tz_offset_min INTEGER NOT NULL,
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
     target_hours REAL, target_date TEXT,
     created_at INTEGER NOT NULL, won_at INTEGER, closed_at INTEGER,
     last_milestone INTEGER NOT NULL DEFAULT 0,
     missed_seen INTEGER NOT NULL DEFAULT 0);

   CREATE TABLE bags (filter_key TEXT PRIMARY KEY, remaining TEXT NOT NULL, last_shown TEXT);
   CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
   CREATE TABLE timer_state (id INTEGER PRIMARY KEY CHECK (id = 1), json TEXT NOT NULL);`,

  // 2 · Phase 7: streak days, freezes and achievements, one record per event (never totals). Columns follow the
  // cosmetics kit's record rules (id, app, kind, times, deleted_at, device_id, dirty, local day) so sync can come later.
  `CREATE TABLE streak_events (
     id TEXT PRIMARY KEY,
     app TEXT NOT NULL,
     kind TEXT NOT NULL CHECK (kind IN ('day_hit','freeze_earned','freeze_used')),
     local_day TEXT NOT NULL,
     goal_min INTEGER,
     created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER,
     device_id TEXT NOT NULL, dirty INTEGER NOT NULL DEFAULT 1,
     UNIQUE (kind, local_day));

   CREATE TABLE achievements (
     id TEXT PRIMARY KEY,
     app TEXT NOT NULL,
     kind TEXT NOT NULL DEFAULT 'achievement',
     key TEXT NOT NULL UNIQUE,
     local_day TEXT NOT NULL,
     created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER,
     device_id TEXT NOT NULL, dirty INTEGER NOT NULL DEFAULT 1);`,

  // 3 · Phase 10 (v1.1): tasks replace subjects (docs/spec/08-data.md 8.T). Same table, same ids, same session link:
  // every subject, session and setting is kept. "general" (id 1) is the no-task row ("just focus").
  `ALTER TABLE subjects RENAME TO tasks;
   ALTER TABLE tasks RENAME COLUMN name TO title;
   ALTER TABLE tasks ADD COLUMN goal_kind TEXT CHECK (goal_kind IN ('exams','studies','biz','work'));
   ALTER TABLE tasks ADD COLUMN rounds_planned INTEGER;
   ALTER TABLE tasks ADD COLUMN rounds_done INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE tasks ADD COLUMN done_at INTEGER;
   ALTER TABLE tasks ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
   ALTER TABLE tasks ADD COLUMN deleted_at INTEGER;
   ALTER TABLE tasks ADD COLUMN device_id TEXT NOT NULL DEFAULT '';
   ALTER TABLE tasks ADD COLUMN dirty INTEGER NOT NULL DEFAULT 1;
   ALTER TABLE sessions RENAME COLUMN subject_id TO task_id;
   UPDATE tasks SET updated_at = created_at;
   UPDATE settings SET key = 'taskId' WHERE key = 'subjectId';
   CREATE INDEX idx_sessions_task ON sessions(task_id);`,

  // 4 · goal deadlines (Sravan, 6 Dec 2026): one model, a target in hours and an optional deadline. The table is
  // rebuilt (SQLite can't drop target_kind's CHECK in place): every row, id, date and the won / missed flags are kept.
  // "exam_date" goals: target_date → deadline; "hours" goals: no deadline; second goals (target NULL): tracked only.
  // failed_at is new (set by the first check after a deadline day ends short of the target).
  `CREATE TABLE goals_v4 (
     id INTEGER PRIMARY KEY,
     kind TEXT NOT NULL CHECK (kind IN ('exams','studies','biz','work')),
     is_win INTEGER NOT NULL DEFAULT 0,
     target_hours REAL,
     deadline TEXT,
     created_at INTEGER NOT NULL, won_at INTEGER, failed_at INTEGER, closed_at INTEGER,
     last_milestone INTEGER NOT NULL DEFAULT 0,
     missed_seen INTEGER NOT NULL DEFAULT 0);
   INSERT INTO goals_v4 (id, kind, is_win, target_hours, deadline, created_at, won_at, failed_at, closed_at, last_milestone, missed_seen)
     SELECT id, kind, is_win, target_hours, CASE WHEN target_kind = 'exam_date' THEN target_date END,
            created_at, won_at, NULL, closed_at, last_milestone, missed_seen
     FROM goals;
   DROP TABLE goals;
   ALTER TABLE goals_v4 RENAME TO goals;`,
];

// Runs every migration after PRAGMA user_version, each in a transaction, then bumps the version.
export async function migrate() {
  const db = await getDb();
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  for (let v = from; v < migrations.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(migrations[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
