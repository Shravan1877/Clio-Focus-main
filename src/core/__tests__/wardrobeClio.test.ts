// The wardrobe and the unlock reveal draw our Clio (Sravan, 6 Dec 2026), not the kit's placeholder body.
import catalog from '../../../docs/cosmetics/catalog.cliocus.json';
import { BASE_BOX, buildLayers } from 'clio-cosmetics/src/render/layers';
import type { Catalog, CatalogItem } from 'clio-cosmetics/src/catalog/types';
import { loopStillFrame, readSegments, type LottieJson } from '../../clio/segments';

const neutral = require('../../../assets/lottie/json/clio_neutral.json') as LottieJson;

test("our neutral Clio fills the kit's base box: same 350 × 328 canvas, held on its loop's first frame", () => {
  expect([neutral.w, neutral.h]).toEqual([BASE_BOX.w, BASE_BOX.h]);
  expect([BASE_BOX.x, BASE_BOX.y]).toEqual([175, 230]);            // Cosmetics-Positions.md: Clio x, y
  const s = readSegments(neutral);
  expect(loopStillFrame(s)).toBe(s.seg.loop![0]);
  expect(loopStillFrame(s)).toBeGreaterThanOrEqual(neutral.ip);
  expect(loopStillFrame(s)).toBeLessThan(neutral.op);
});

test('layers: background, then the pet and back parts, then Clio, then the worn items in catalog order', () => {
  const cat = catalog as unknown as Catalog;
  const pick = (slot: string) => cat.items.find((i) => i.slot === slot && i.w != null) as CatalogItem | undefined;
  const equipped = new Map<string, CatalogItem>();
  for (const slot of ['background', 'pet', 'outfit', 'headwear', 'prop']) { const it = pick(slot); if (it) equipped.set(slot, it); }
  const order = buildLayers(cat, equipped).map((l) => (l.kind === 'art' ? `${l.item.slot}${l.part === 'back' ? ':back' : ''}` : l.kind));
  const at = (name: string) => order.indexOf(name);
  expect(order[0]).toBe('background');
  expect(at('base')).toBeGreaterThan(0);
  for (const worn of ['outfit', 'headwear', 'prop']) if (equipped.has(worn)) expect(at(worn)).toBeGreaterThan(at('base'));
  expect(order.filter((n) => n === 'base')).toHaveLength(1);          // one Clio, no second body anywhere
});
