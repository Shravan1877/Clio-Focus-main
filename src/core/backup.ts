// Backup file shape and checks (CLAUDE.md 14, 14.T). Pure: no IO, so it can be tested.
// The file holds the raw rows of 7 tables; bags and timer_state are left out.
// Version 2 (Phase 7) adds streak_events and achievements. Version 3 (Phase 10, tasks) has `tasks` in place of
// `subjects` and sessions carry `task_id`. Versions 1 and 2 still import: their subjects become tasks (no goal, no
// round count), sessions' subject_id → task_id, the setting subjectId → taskId; version 1 has no streaks or achievements.
// Version 4 (goal deadlines, migration 4): goals carry `deadline` and `failed_at` in place of target_kind / target_date.
// Versions 1–3 still import: an "exam_date" goal's target_date becomes its deadline, other goals get none.

export const BACKUP_VERSION = 4;
const V2_TABLES = ['streak_events', 'achievements'];

// The columns each table may carry in a backup (migrations 1–4). Anything else in a row is ignored.
export const BACKUP_TABLES = {
  tasks: [
    'id', 'title', 'goal_kind', 'rounds_planned', 'rounds_done', 'done_at', 'created_at', 'archived', 'updated_at',
    'deleted_at', 'device_id', 'dirty',
  ],
  sessions: ['id', 'started_at', 'tz_offset_min', 'planned_s', 'focused_s', 'ended_at', 'outcome', 'excuse_used', 'task_id'],
  leaves: ['id', 'session_id', 'left_at', 'back_at', 'counted'],
  goals: [
    'id', 'kind', 'is_win', 'target_hours', 'deadline', 'created_at', 'won_at', 'failed_at', 'closed_at',
    'last_milestone', 'missed_seen',
  ],
  settings: ['key', 'value'],
  streak_events: [
    'id', 'app', 'kind', 'local_day', 'goal_min', 'created_at', 'updated_at', 'deleted_at', 'device_id', 'dirty',
  ],
  achievements: [
    'id', 'app', 'kind', 'key', 'local_day', 'created_at', 'updated_at', 'deleted_at', 'device_id', 'dirty',
  ],
} as const;
export type BackupTable = keyof typeof BACKUP_TABLES;
export const BACKUP_TABLE_NAMES = Object.keys(BACKUP_TABLES) as BackupTable[];

// Older files: the file's key and columns where they differ from version 4, and the last version that had them
const OLD_TABLES: Partial<Record<BackupTable, { upTo: number; key: string; cols: readonly string[] }>> = {
  tasks: { upTo: 2, key: 'subjects', cols: ['id', 'name', 'created_at', 'archived'] },
  sessions: { upTo: 2, key: 'sessions', cols: ['id', 'started_at', 'tz_offset_min', 'planned_s', 'focused_s', 'ended_at', 'outcome', 'excuse_used', 'subject_id'] },
  goals: { upTo: 3, key: 'goals', cols: [
    'id', 'kind', 'is_win', 'target_kind', 'target_hours', 'target_date', 'created_at', 'won_at', 'closed_at',
    'last_milestone', 'missed_seen'] },
};

export type Cell = string | number | null;
export type Row = Record<string, Cell>;
export type BackupRows = Record<BackupTable, Row[]>;
export interface BackupFile extends BackupRows {
  app: string;
  version: number;
  exportedAt: number;
}

export function buildBackup(app: string, exportedAt: number, rows: BackupRows): BackupFile {
  return { app, version: BACKUP_VERSION, exportedAt, ...rows };
}

const isCell = (v: unknown): v is Cell => v === null || typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v));

// A subject row of a version 1/2 file as a task row (14.T)
function subjectToTask(r: Row): Row {
  const created = r.created_at ?? 0;
  return {
    id: r.id, title: r.name, goal_kind: null, rounds_planned: null, rounds_done: 0, done_at: null,
    created_at: created, archived: r.archived ?? 0, updated_at: created, deleted_at: null, device_id: '', dirty: 1,
  };
}

// A goal row of a version 1–3 file as migration 4 makes it
function oldGoal(r: Row): Row {
  const { target_kind, target_date, ...rest } = r;
  return { ...rest, deadline: target_kind === 'exam_date' ? target_date ?? null : null, failed_at: null };
}

function oldToNew(table: BackupTable, r: Row): Row {
  if (table === 'tasks') return subjectToTask(r);
  if (table === 'goals') return oldGoal(r);
  if (table === 'sessions') {
    const { subject_id, ...rest } = r;
    return subject_id === undefined ? rest : { ...rest, task_id: subject_id };
  }
  if (table === 'settings' && r.key === 'subjectId') return { ...r, key: 'taskId' };
  return r;
}

// Parses and checks a backup file's text: version 1 to 4, every table's array present (v1: the first 5), every
// row an object whose known columns hold plain values. Returns only the known columns of each row, in version 4's
// shape, or null if anything is off.
export function parseBackup(text: string): BackupRows | null {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  const file = raw as Record<string, unknown>;
  const version = file.version;
  if (version !== 1 && version !== 2 && version !== 3 && version !== BACKUP_VERSION) return null;
  const out = {} as BackupRows;
  for (const table of BACKUP_TABLE_NAMES) {
    const oldShape = OLD_TABLES[table];
    const shape = oldShape && version <= oldShape.upTo ? oldShape : undefined;
    const old = shape !== undefined || (table === 'settings' && version <= 2);
    const key = shape?.key ?? table;
    const cols = shape?.cols ?? BACKUP_TABLES[table];
    const list = version === 1 && V2_TABLES.includes(table) ? [] : file[key];
    if (!Array.isArray(list)) return null;
    const rows: Row[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
      const row: Row = {};
      for (const col of cols) {
        const v = (item as Record<string, unknown>)[col];
        if (v === undefined) continue;
        if (!isCell(v)) return null;
        row[col] = v;
      }
      if (Object.keys(row).length === 0) return null;
      if (table === 'tasks' && (row.id === undefined || (shape ? row.name : row.title) === undefined)) return null;
      rows.push(old ? oldToNew(table, row) : row);
    }
    out[table] = rows;
  }
  return out;
}
