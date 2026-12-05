// Turning an achievement into a cosmetic (CLAUDE.md section 8).
// Apps decide when an achievement is earned. The kit decides what it gives.

import type { CatalogIndex } from '../catalog';
import { TIERS, type CatalogItem, type Tier } from '../catalog/types';
import { UNLOCK_PATTERN } from '../catalog/validate';
import type { Sql } from '../store/db';
import { achievementId, grantId } from '../store/ids';
import { getKv, insertGrant, setKv, type Session, type StoreEnv } from '../store/store';
import { localDate, utc } from '../store/time';

export interface AchievementText {
  title: string;
  description: string;
}

export type UnlockResult =
  | { status: 'granted'; item: CatalogItem }
  | { status: 'already_owned'; item: CatalogItem }
  | { status: 'tier_locked'; item: CatalogItem }
  | { status: 'no_item' };

export interface PendingReveal {
  grantId: string;
  cosmeticId: string;
  title: string | null;
  description: string | null;
}

const tierRank = (t: Tier) => TIERS.indexOf(t);

/** The user's plan. Free until sync (phase 9) says otherwise. */
export async function getPlan(db: Sql): Promise<Tier> {
  const plan = (await getKv(db, 'plan')) as Tier | null;
  return plan && TIERS.includes(plan) ? plan : 'free';
}

export async function setPlan(db: Sql, plan: Tier): Promise<void> {
  await setKv(db, 'plan', plan);
}

/**
 * Records an earned achievement and grants its item, once ever:
 * 1. save the achievement (a repeat is ignored: same deterministic id)
 * 2. find the item whose `unlock` is the key; none → keep the achievement and stop
 * 3. already owned → stop
 * 4. item's tier above the user's plan → stop (the achievement is kept)
 * 5. save the grant (dirty, for sync) and queue its unlock reveal
 */
export async function reportAchievement(
  env: StoreEnv,
  session: Session,
  catalog: CatalogIndex,
  key: string,
  text: AchievementText,
): Promise<UnlockResult> {
  if (typeof key !== 'string' || !UNLOCK_PATTERN.test(key)) {
    throw new Error(`clio-cosmetics: "${key}" isn't an achievement key (app_rule, e.g. cliocus_streak_7)`);
  }
  return env.db.transaction(async (tx) => {
    const d = env.now();
    await tx.run(
      `INSERT OR IGNORE INTO achievements
         (id, app, kind, created_at, updated_at, deleted_at, device_id, dirty, key, title, description, earned_at, local_date)
       VALUES (?, ?, 'achievement', ?, ?, NULL, ?, 1, ?, ?, ?, ?, ?)`,
      [achievementId(key), env.app, utc(d), utc(d), session.deviceId, key, text.title, text.description, utc(d), localDate(d)],
    );
    return grantFor(tx, env, session, catalog, key, text, await getPlan(tx));
  });
}

async function grantFor(
  tx: Sql,
  env: StoreEnv,
  session: Session,
  catalog: CatalogIndex,
  key: string,
  text: { title: string | null; description: string | null },
  plan: Tier,
): Promise<UnlockResult> {
  const item = catalog.byUnlock.get(key);
  if (!item) return { status: 'no_item' };
  if (await tx.get('SELECT id FROM cosmetic_grants WHERE id = ?', [grantId(item.id)])) return { status: 'already_owned', item };
  if (tierRank(item.tier_required) > tierRank(plan)) return { status: 'tier_locked', item };

  await insertGrant(tx, env, session.deviceId, item.id, key);
  await tx.run('INSERT OR IGNORE INTO reveal_queue (grant_id, cosmetic_id, title, description, queued_at) VALUES (?, ?, ?, ?, ?)', [
    grantId(item.id),
    item.id,
    text.title,
    text.description,
    utc(env.now()),
  ]);
  return { status: 'granted', item };
}

/**
 * Grants items for achievements earned earlier that couldn't give one then: the catalog
 * didn't have the item yet, or the plan was too low. Runs at start-up.
 */
export async function grantEarnedAchievements(env: StoreEnv, session: Session, catalog: CatalogIndex): Promise<CatalogItem[]> {
  return env.db.transaction(async (tx) => {
    const plan = await getPlan(tx);
    const earned = await tx.all<{ key: string; title: string | null; description: string | null }>(
      'SELECT key, title, description FROM achievements WHERE deleted_at IS NULL ORDER BY earned_at, key',
    );
    const granted: CatalogItem[] = [];
    for (const a of earned) {
      const result = await grantFor(tx, env, session, catalog, a.key, a, plan);
      if (result.status === 'granted') granted.push(result.item);
    }
    return granted;
  });
}

/** Grants not yet shown as a reveal on this phone, oldest first. */
export async function getPendingReveals(db: Sql): Promise<PendingReveal[]> {
  const rows = await db.all<{ grant_id: string; cosmetic_id: string; title: string | null; description: string | null }>(
    'SELECT grant_id, cosmetic_id, title, description FROM reveal_queue WHERE shown_at IS NULL ORDER BY rowid',
  );
  return rows.map((r) => ({ grantId: r.grant_id, cosmeticId: r.cosmetic_id, title: r.title, description: r.description }));
}

export async function markRevealShown(env: StoreEnv, grant: string): Promise<void> {
  await env.db.run('UPDATE reveal_queue SET shown_at = ? WHERE grant_id = ? AND shown_at IS NULL', [utc(env.now()), grant]);
}
