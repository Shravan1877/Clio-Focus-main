import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getBundledCatalog, loadCatalog, validateCatalog, type Catalog } from '../src/catalog';
import { parsePositions } from '../scripts/lib/positions';
import { svgSize } from '../scripts/lib/art';

const ROOT = join(__dirname, '..');
const raw = () => JSON.parse(readFileSync(join(ROOT, 'catalog.json'), 'utf8')) as Catalog;

test('the real catalog is valid and has 46 items', () => {
  assert.deepEqual(validateCatalog(raw()), []);
  assert.equal(raw().items.length, 46);
});

test('the bundled copy is identical to catalog.json', () => {
  assert.equal(readFileSync(join(ROOT, 'assets', 'catalog.json'), 'utf8'), readFileSync(join(ROOT, 'catalog.json'), 'utf8'));
});

test('lookups by id, slot and unlock key', () => {
  const c = getBundledCatalog();
  assert.equal(c.byId.get('outfit_cardboard_knight')?.unlock, 'cliocus_streak_7');
  assert.equal(c.byUnlock.get('cliocus_streak_7')?.id, 'outfit_cardboard_knight');
  assert.equal(c.bySlot.get('headwear')?.length, 10);
  assert.equal(c.bySlot.get('outfit')?.length, 9);
  assert.equal(c.bySlot.get('prop')?.length, 18);
  assert.equal(c.bySlot.get('pet')?.length, 4);
  assert.equal(c.bySlot.get('background')?.length, 5);
  assert.deepEqual(
    c.starters.map((i) => i.id).sort(),
    [
      'background_parking_lot_dusk', 'background_seabed', 'headwear_traffic_cone', 'outfit_inside_out_hoodie',
      'pet_pet_rock', 'prop_rubber_chicken', 'prop_suspicious_sandwich',
    ],
  );
});

test('every non-background item has a position, every item except pending art has size and hash', () => {
  for (const item of raw().items) {
    assert.ok(Number.isFinite(item.x) && Number.isFinite(item.y), `${item.id} has no position`);
    if (item.id === 'outfit_tiny_tie') continue; // TODO(sravan): art not made yet
    assert.ok(item.w && item.h && item.hash, `${item.id} has no size or hash`);
  }
});

function broken(change: (c: Catalog) => void): string[] {
  const c = raw();
  change(c);
  return validateCatalog(c);
}

test('rejects a duplicate id', () => {
  const errs = broken((c) => c.items.push({ ...c.items[10] }));
  assert.ok(errs.some((e) => e.includes('duplicate id')), errs.join('\n'));
});

test('rejects a duplicate unlock key', () => {
  const errs = broken((c) => (c.items[10].unlock = c.items[11].unlock));
  assert.ok(errs.some((e) => e.includes('is also used by')), errs.join('\n'));
});

test('rejects ids that break the naming rules', () => {
  assert.ok(broken((c) => (c.items[10].id = 'Prop-Bad')).some((e) => e.includes('lowercase')));
  assert.ok(broken((c) => (c.items[10].id = 'wrongslot_' + c.items[10].id)).some((e) => e.includes('must start with its slot')));
  assert.ok(broken((c) => (c.items[10].file = 'other.svg')).some((e) => e.includes('file must be')));
  assert.ok(broken((c) => (c.items[10].unlock = 'nounderscore')).some((e) => e.includes('unlock must be')));
});

test('rejects a non-background item without x and y', () => {
  const errs = broken((c) => ((c.items[10] as unknown as Record<string, unknown>).x = null));
  assert.ok(errs.some((e) => e.includes('x and y')), errs.join('\n'));
});

test('rejects a default loadout without a background or with an earned item', () => {
  assert.ok(broken((c) => (c.default_loadout = {})).some((e) => e.includes('must have a background')));
  assert.ok(broken((c) => (c.default_loadout = { background: 'background_night_sky' })).some((e) => e.includes('starter')));
});

test('loadCatalog throws, listing every problem', () => {
  const c = raw();
  c.items[1].unlock = c.items[10].unlock;
  c.items[2].id = 'BAD';
  assert.throws(() => loadCatalog(c), (e: Error) => /invalid catalog/.test(e.message) && /also used by/.test(e.message) && /BAD/.test(e.message));
});

test('positions parser reads x, y, back parts and n/a', () => {
  const md = [
    '## Prop (2)',
    '| ID | Name | x | y | Back part (x, y) | Notes | Done |',
    '| :-- | :-- | :-- | :-- | :-- | :-- | :-- |',
    '| `prop_a` | A | 10 | 20 | n/a | | [Y] |',
    '| `prop_b` | B | 30 | 40 | 5, 6 | | [Y] |',
    '| `prop_c` | C |  |  |  | | [ ] |',
    '## Background (1)',
    '| ID | Name | Key object x, y | Safe-area notes | Done |',
    '| `background_x` | X | | | |',
  ].join('\n');
  const p = parsePositions(md);
  assert.deepEqual(p.get('prop_a'), { x: 10, y: 20, back: undefined });
  assert.deepEqual(p.get('prop_b'), { x: 30, y: 40, back: { x: 5, y: 6 } });
  assert.deepEqual(p.get('prop_c'), { x: null, y: null, back: null });
  assert.equal(p.has('background_x'), false);
});

test('svg size reads width/height, decimals and viewBox', () => {
  assert.deepEqual(svgSize('<svg width="52" height="177" viewBox="0 0 52 177">'), { w: 52, h: 177 });
  assert.deepEqual(svgSize('<svg width="180.66" height="230.17">'), { w: 180.66, h: 230.17 });
  assert.deepEqual(svgSize('<svg viewBox="0 0 40 50">'), { w: 40, h: 50 });
});
