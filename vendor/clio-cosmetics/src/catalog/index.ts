// Loading the catalog and looking items up (internal; not part of the public API).

import bundledCatalogJson from '../../assets/catalog.json';
import type { Catalog, CatalogItem, Slot } from './types';
import { validateCatalog } from './validate';

export * from './types';
export { validateCatalog } from './validate';

export interface CatalogIndex {
  catalog: Catalog;
  byId: Map<string, CatalogItem>;
  bySlot: Map<Slot, CatalogItem[]>;
  byUnlock: Map<string, CatalogItem>;
  /** Items owned from the start (bundled, no unlock key). */
  starters: CatalogItem[];
}

export function indexCatalog(catalog: Catalog): CatalogIndex {
  const byId = new Map<string, CatalogItem>();
  const bySlot = new Map<Slot, CatalogItem[]>();
  const byUnlock = new Map<string, CatalogItem>();
  for (const item of catalog.items) {
    byId.set(item.id, item);
    const list = bySlot.get(item.slot) ?? [];
    list.push(item);
    bySlot.set(item.slot, list);
    if (item.unlock) byUnlock.set(item.unlock, item);
  }
  const starters = catalog.items.filter((it) => it.bundled && it.unlock === null);
  return { catalog, byId, bySlot, byUnlock, starters };
}

/** Validates and indexes a catalog. Throws with every problem listed if it's invalid. */
export function loadCatalog(data: unknown): CatalogIndex {
  const errors = validateCatalog(data);
  if (errors.length > 0) {
    throw new Error(`clio-cosmetics: invalid catalog:\n- ${errors.join('\n- ')}`);
  }
  return indexCatalog(data as Catalog);
}

let bundled: CatalogIndex | null = null;

/** The catalog shipped inside the package (assets/catalog.json). */
export function getBundledCatalog(): CatalogIndex {
  if (!bundled) bundled = loadCatalog(bundledCatalogJson);
  return bundled;
}
