import { getDb } from './db';

export interface Bag { remaining: string[]; lastShown: string | null }

export async function getBag(key: string): Promise<Bag | null> {
  const db = await getDb();
  const r = await db.getFirstAsync<{ remaining: string; last_shown: string | null }>(
    'SELECT remaining, last_shown FROM bags WHERE filter_key = ?', key);
  return r ? { remaining: JSON.parse(r.remaining), lastShown: r.last_shown } : null;
}

export async function getAllBags(): Promise<Map<string, Bag>> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ filter_key: string; remaining: string; last_shown: string | null }>('SELECT * FROM bags');
  return new Map(rows.map((r) => [r.filter_key, { remaining: JSON.parse(r.remaining), lastShown: r.last_shown }]));
}

export async function saveBag(key: string, remaining: string[], lastShown: string | null) {
  const db = await getDb();
  await db.runAsync('INSERT OR REPLACE INTO bags (filter_key, remaining, last_shown) VALUES (?, ?, ?)',
    key, JSON.stringify(remaining), lastShown);
}
