// Backup file shape and checks (CLAUDE.md 14). Pure: no IO, so it can be tested.
// The file holds the raw rows of 5 tables; bags and timer_state are left out.

export const BACKUP_VERSION = 1;

// The columns each table may carry in a backup (migration 1). Anything else in a row is ignored.
export const BACKUP_TABLES = {
  subjects: ['id', 'name', 'created_at', 'archived'],
  sessions: ['id', 'started_at', 'tz_offset_min', 'planned_s', 'focused_s', 'ended_at', 'outcome', 'excuse_used', 'subject_id'],
  leaves: ['id', 'session_id', 'left_at', 'back_at', 'counted'],
  goals: [
    'id', 'kind', 'is_win', 'target_kind', 'target_hours', 'target_date', 'created_at', 'won_at', 'closed_at',
    'last_milestone', 'missed_seen',
  ],
  settings: ['key', 'value'],
} as const;
export type BackupTable = keyof typeof BACKUP_TABLES;
export const BACKUP_TABLE_NAMES = Object.keys(BACKUP_TABLES) as BackupTable[];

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

// Parses and checks a backup file's text: version 1, the 5 arrays present, every row an object whose known
// columns hold plain values. Returns only the known columns of each row, or null if anything is off.
export function parseBackup(text: string): BackupRows | null {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  const file = raw as Record<string, unknown>;
  if (file.version !== BACKUP_VERSION) return null;
  const out = {} as BackupRows;
  for (const table of BACKUP_TABLE_NAMES) {
    const list = file[table];
    if (!Array.isArray(list)) return null;
    const rows: Row[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object' || Array.isArray(item)) return null;
      const row: Row = {};
      for (const col of BACKUP_TABLES[table]) {
        const v = (item as Record<string, unknown>)[col];
        if (v === undefined) continue;
        if (!isCell(v)) return null;
        row[col] = v;
      }
      if (Object.keys(row).length === 0) return null;
      rows.push(row);
    }
    out[table] = rows;
  }
  return out;
}
