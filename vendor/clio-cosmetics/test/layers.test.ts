import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBundledCatalog } from '../src/catalog';
import type { CatalogItem } from '../src/catalog/types';
import { buildLayers, equippedItems } from '../src/render/layers';

const { catalog, byId } = getBundledCatalog();
const kinds = (loadout: Record<string, string>) =>
  buildLayers(catalog, equippedItems(loadout, byId)).map((l) => (l.kind === 'art' ? `${l.part}:${l.item.slot}` : l.kind));

test('layers follow catalog.layer_order, back to front', () => {
  const order = kinds({
    background: 'background_seabed',
    pet: 'pet_pet_rock',
    outfit: 'outfit_inside_out_hoodie',
    headwear: 'headwear_traffic_cone',
    prop: 'prop_rubber_chicken',
  });
  assert.deepEqual(order, ['background', 'front:pet', 'base', 'front:outfit', 'front:headwear', 'front:prop']);
});

test('Clio is always drawn, even with nothing equipped', () => {
  assert.deepEqual(kinds({}), ['base']);
});

test('unknown ids, wrong slots and items without art draw nothing', () => {
  assert.deepEqual(kinds({ headwear: 'headwear_does_not_exist', prop: 'headwear_traffic_cone', outfit: 'outfit_tiny_tie' }), ['base']);
});

test('a back part is drawn on the back layer, behind Clio, at its own position', () => {
  const moons = { ...byId.get('prop_orbiting_moons')!, back_x: 400, back_y: 300, back_w: 50, back_h: 60 } as CatalogItem;
  const layers = buildLayers(catalog, new Map([['prop', moons]]));
  assert.deepEqual(
    layers.map((l) => (l.kind === 'art' ? [l.part, l.file, l.x, l.y, l.w, l.h] : l.kind)),
    [
      ['back', 'prop_orbiting_moons_back.svg', 400, 300, 50, 60],
      'base',
      ['front', 'prop_orbiting_moons.svg', moons.x, moons.y, moons.w, moons.h],
    ],
  );
});

test('a back part without a measured position is skipped', () => {
  assert.deepEqual(kinds({ prop: 'prop_orbiting_moons' }), ['base', 'front:prop']);
});
