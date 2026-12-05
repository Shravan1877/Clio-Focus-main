import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, test } from 'node:test';
import { getBundledCatalog, indexCatalog, type Catalog, type CatalogIndex } from '../src/catalog';
import type { Tier } from '../src/catalog/types';
import { createCosmetics, type Cosmetics } from '../src/runtime/core';
import { achievementId, grantId } from '../src/store/ids';
import { setPlan } from '../src/unlock/unlock';
import { openNodeDb } from './nodeDb';

const text = (key: string) => ({ title: `Title ${key}`, description: `Description ${key}` });
const running: Cosmetics[] = [];
const tempDirs: string[] = [];
let clock = 0;

function kit(opts: { file?: string; catalog?: CatalogIndex } = {}) {
  let n = 0;
  const c = createCosmetics({
    openDb: async () => openNodeDb(opts.file),
    randomId: () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`,
    now: () => new Date(Date.UTC(2026, 11, 1, 10, 0, clock++)),
    catalog: opts.catalog,
  });
  running.push(c);
  return c;
}
async function started(opts?: Parameters<typeof kit>[0]) {
  const c = kit(opts);
  await c.init({ app: 'cliocus', storageBaseUrl: 'https://example.invalid' });
  return c;
}
/** A copy of the catalog with some changes, as a newer catalog would be. */
function catalogWith(change: (c: Catalog) => void): CatalogIndex {
  const copy = JSON.parse(JSON.stringify(getBundledCatalog().catalog)) as Catalog;
  change(copy);
  return indexCatalog(copy);
}
const count = async (c: Cosmetics, sql: string) => (await (await c.db()).get<{ n: number }>(sql))!.n;

afterEach(async () => {
  while (running.length) await running.pop()!.close();
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true });
});

test('done-when: cliocus_streak_7 gives the cardboard knight armor once; firing again does nothing', async () => {
  const c = await started();
  assert.equal(c.getState().ownedIds.has('outfit_cardboard_knight'), false);

  const first = await c.reportAchievement('cliocus_streak_7', text('cliocus_streak_7'));
  assert.equal(first.status, 'granted');
  assert.ok(c.getState().ownedIds.has('outfit_cardboard_knight'));
  assert.ok(c.getState().owned.some((i) => i.id === 'outfit_cardboard_knight'));

  const again = await c.reportAchievement('cliocus_streak_7', text('cliocus_streak_7'));
  assert.equal(again.status, 'already_owned');
  assert.equal(await count(c, "SELECT COUNT(*) AS n FROM cosmetic_grants WHERE cosmetic_id = 'outfit_cardboard_knight'"), 1);
  assert.equal(await count(c, 'SELECT COUNT(*) AS n FROM achievements'), 1);
  assert.equal(c.getState().reveals.length, 1);
});

test('a grant is saved as a synced record with the achievement key as its source', async () => {
  const c = await started();
  await c.reportAchievement('cliocus_streak_7', text('cliocus_streak_7'));
  const db = await c.db();
  const g = await db.get<Record<string, unknown>>("SELECT * FROM cosmetic_grants WHERE cosmetic_id = 'outfit_cardboard_knight'");
  assert.equal(g!.id, grantId('outfit_cardboard_knight'));
  assert.equal(g!.source, 'cliocus_streak_7');
  assert.equal(g!.dirty, 1);
  assert.equal(g!.app, 'cliocus');
  const a = await db.get<Record<string, unknown>>('SELECT * FROM achievements');
  assert.equal(a!.id, achievementId('cliocus_streak_7'));
  assert.equal(a!.key, 'cliocus_streak_7');
  assert.equal(a!.title, 'Title cliocus_streak_7');
  assert.equal(a!.kind, 'achievement');
  assert.equal(a!.dirty, 1);
});

test('the reveal queue holds the item and the app\'s wording until shown', async () => {
  const c = await started();
  await c.reportAchievement('cliocus_hours_1', text('cliocus_hours_1'));
  const [reveal] = c.getState().reveals;
  assert.deepEqual(reveal, {
    grantId: grantId('prop_giant_hourglass'),
    cosmeticId: 'prop_giant_hourglass',
    title: 'Title cliocus_hours_1',
    description: 'Description cliocus_hours_1',
  });
  await c.markRevealShown(reveal.grantId);
  assert.deepEqual(c.getState().reveals, []);
  // Shown reveals don't come back on a repeat report.
  await c.reportAchievement('cliocus_hours_1', text('cliocus_hours_1'));
  assert.deepEqual(c.getState().reveals, []);
});

test('unknown key: the achievement is kept, nothing is granted, and a later catalog grants it', async () => {
  const c = await started();
  const result = await c.reportAchievement('cliocus_mystery_99', text('cliocus_mystery_99'));
  assert.equal(result.status, 'no_item');
  assert.equal(await count(c, "SELECT COUNT(*) AS n FROM achievements WHERE key = 'cliocus_mystery_99'"), 1);
  assert.equal(c.getState().reveals.length, 0);

  // The app restarts with a newer catalog that has an item for that key.
  const file = join(mkdtempSync(join(tmpdir(), 'clio-')), 'db');
  tempDirs.push(join(file, '..'));
  const first = await started({ file });
  await first.reportAchievement('cliocus_mystery_99', text('cliocus_mystery_99'));
  await first.close();
  const newer = catalogWith((cat) => {
    cat.items.find((i) => i.id === 'headwear_plain_beanie')!.unlock = 'cliocus_mystery_99';
  });
  const second = await started({ file, catalog: newer });
  assert.ok(second.getState().ownedIds.has('headwear_plain_beanie'));
  assert.deepEqual(
    second.getState().reveals.map((r) => [r.cosmeticId, r.title]),
    [['headwear_plain_beanie', 'Title cliocus_mystery_99']],
  );
});

test('an item above the user\'s plan is not granted; the achievement is kept and grants after an upgrade', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'clio-')), 'db');
  tempDirs.push(join(file, '..'));
  const midOnly = catalogWith((cat) => {
    cat.items.find((i) => i.id === 'outfit_cardboard_knight')!.tier_required = 'mid';
  });
  const c = await started({ file, catalog: midOnly });
  const result = await c.reportAchievement('cliocus_streak_7', text('cliocus_streak_7'));
  assert.equal(result.status, 'tier_locked');
  assert.equal(c.getState().ownedIds.has('outfit_cardboard_knight'), false);
  assert.equal(await count(c, 'SELECT COUNT(*) AS n FROM achievements'), 1);

  // Upgrade to Base: still below Mid, so still not granted after a restart.
  await setPlan(await c.db(), 'base' as Tier);
  await c.close();
  const onBase = await started({ file, catalog: midOnly });
  assert.equal(onBase.getState().ownedIds.has('outfit_cardboard_knight'), false);

  // Upgrade to Mid: granted at the next start, with its reveal.
  await setPlan(await onBase.db(), 'mid' as Tier);
  await onBase.close();
  const onMid = await started({ file, catalog: midOnly });
  assert.ok(onMid.getState().ownedIds.has('outfit_cardboard_knight'));
  assert.deepEqual(onMid.getState().reveals.map((r) => r.cosmeticId), ['outfit_cardboard_knight']);
});

test('two achievements at once: both granted, two reveals in the order reported', async () => {
  const c = await started();
  const [a, b] = await Promise.all([
    c.reportAchievement('cliocus_first_daily_goal', text('cliocus_first_daily_goal')),
    c.reportAchievement('cliocus_first_freeze', text('cliocus_first_freeze')),
  ]);
  assert.equal(a.status, 'granted');
  assert.equal(b.status, 'granted');
  assert.deepEqual(
    c.getState().reveals.map((r) => r.cosmeticId),
    ['prop_participation_trophy', 'headwear_ice_block'],
  );
});

test('the same achievement twice at once still grants once', async () => {
  const c = await started();
  const results = await Promise.all([1, 2, 3].map(() => c.reportAchievement('cliocus_hours_10', text('cliocus_hours_10'))));
  assert.deepEqual(results.map((r) => r.status).sort(), ['already_owned', 'already_owned', 'granted']);
  assert.equal(c.getState().reveals.length, 1);
});

test('a key that breaks the app_rule naming is refused', async () => {
  const c = await started();
  await assert.rejects(c.reportAchievement('Streak 7', text('x')), /isn't an achievement key/);
  await assert.rejects(c.reportAchievement('', text('x')), /isn't an achievement key/);
});

test('using the kit before initCosmetics() says what to do', async () => {
  const c = kit();
  await assert.rejects(c.reportAchievement('cliocus_streak_7', text('x')), /call initCosmetics\(\)/);
});

test('useCosmetics state: owned, loadout and equipping an earned item, surviving a restart', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'clio-')), 'db');
  tempDirs.push(join(file, '..'));
  const c = await started({ file });
  assert.equal(c.getState().ready, true);
  assert.equal(c.getState().owned.length, 7);
  assert.deepEqual(c.getState().loadout, { background: 'background_seabed' });

  await c.reportAchievement('cliocus_streak_7', text('cliocus_streak_7'));
  await c.equip('outfit', 'outfit_cardboard_knight');
  assert.deepEqual(c.getState().loadout, { background: 'background_seabed', outfit: 'outfit_cardboard_knight' });
  await c.close();

  const again = await started({ file });
  assert.deepEqual(again.getState().loadout, { background: 'background_seabed', outfit: 'outfit_cardboard_knight' });
  assert.equal(again.getState().owned.length, 8);
  // The reveal not yet shown is still waiting after the restart.
  assert.deepEqual(again.getState().reveals.map((r) => r.cosmeticId), ['outfit_cardboard_knight']);
});

test('subscribers hear about every change', async () => {
  const c = kit();
  let calls = 0;
  const stop = c.subscribe(() => calls++);
  await c.init({ app: 'cliocus', storageBaseUrl: 'x' });
  const afterInit = calls;
  assert.ok(afterInit >= 1);
  await c.reportAchievement('cliocus_streak_7', text('x'));
  assert.ok(calls > afterInit);
  stop();
});
