import { getDb } from './db';

export interface Subject { id: number; name: string }

export async function listSubjects() {
  const db = await getDb();
  return db.getAllAsync<Subject>('SELECT id, name FROM subjects WHERE archived = 0 ORDER BY id');
}

// every subject, archived ones too (S1 names old sessions)
export async function allSubjects() {
  const db = await getDb();
  return db.getAllAsync<Subject>('SELECT id, name FROM subjects ORDER BY id');
}

export async function addSubject(name: string, now: number) {
  const db = await getDb();
  const r = await db.runAsync('INSERT INTO subjects (name, created_at) VALUES (?, ?)', name, now);
  return r.lastInsertRowId;
}

export async function getSubject(id: number) {
  const db = await getDb();
  return db.getFirstAsync<Subject>('SELECT id, name FROM subjects WHERE id = ?', id);
}

export async function renameSubject(id: number, name: string) {
  const db = await getDb();
  await db.runAsync('UPDATE subjects SET name = ? WHERE id = ?', name, id);
}

// "general" (id 1) can't be deleted
export async function archiveSubject(id: number) {
  if (id === 1) return;
  const db = await getDb();
  await db.runAsync('UPDATE subjects SET archived = 1 WHERE id = ?', id);
}
