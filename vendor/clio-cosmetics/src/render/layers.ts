// Works out what to draw, in which order and where (CLAUDE.md section 5). Pure, no React.

import type { Catalog, CatalogItem, Loadout, Slot } from '../catalog/types';

export type Layer =
  | { kind: 'background'; key: string; item: CatalogItem }
  | { kind: 'base'; key: string; x: number; y: number; w: number; h: number }
  | { kind: 'art'; key: string; item: CatalogItem; file: string; x: number; y: number; w: number; h: number; part: 'front' | 'back' };

/** Clio's base: 350 × 328 at 175, 230 on the 700 × 700 canvas. Never moves. */
export const BASE_BOX = { x: 175, y: 230, w: 350, h: 328 };

/** Equipped items that exist in the catalog and are in the right slot. Unknown ids are skipped. */
export function equippedItems(loadout: Loadout, byId: Map<string, CatalogItem>): Map<string, CatalogItem> {
  const out = new Map<string, CatalogItem>();
  for (const [slot, id] of Object.entries(loadout) as [Slot, string | undefined][]) {
    const item = id ? byId.get(id) : undefined;
    if (item && item.slot === slot) out.set(slot, item);
  }
  return out;
}

/** Every layer to draw, back to front, following catalog.layer_order. */
export function buildLayers(catalog: Catalog, equipped: Map<string, CatalogItem>): Layer[] {
  const layers: Layer[] = [];
  for (const name of catalog.layer_order) {
    if (name === 'background') {
      const item = equipped.get('background');
      if (item) layers.push({ kind: 'background', key: `bg:${item.id}`, item });
    } else if (name === 'base') {
      layers.push({ kind: 'base', key: 'base', ...BASE_BOX });
    } else if (name === 'back') {
      // Back parts of equipped items, in the order of their own slots.
      for (const slot of catalog.layer_order) {
        const item = equipped.get(slot);
        if (!item?.back_file || item.back_x == null || item.back_y == null || item.back_w == null || item.back_h == null) continue;
        layers.push({
          kind: 'art', key: `back:${item.id}`, item, file: item.back_file, part: 'back',
          x: item.back_x, y: item.back_y, w: item.back_w, h: item.back_h,
        });
      }
    } else {
      const item = equipped.get(name);
      if (!item || item.w == null || item.h == null) continue; // art not made yet: draw nothing
      layers.push({ kind: 'art', key: `item:${item.id}`, item, file: item.file, part: 'front', x: item.x, y: item.y, w: item.w, h: item.h });
    }
  }
  return layers;
}
