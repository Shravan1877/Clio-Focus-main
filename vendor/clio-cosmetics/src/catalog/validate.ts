// Checks a catalog against the rules in CLAUDE.md section 4.
// Used by scripts/build-catalog.ts (fails the build) and at runtime (rejects a bad catalog).

import { MOTIONS, MOTION_PRESETS, RARITIES, SLOTS, TIERS, type Catalog, type CatalogItem } from './types';

const ID_PATTERN = /^[a-z0-9_]+$/;
/** Achievement keys are app_rule, e.g. cliocus_streak_7. */
export const UNLOCK_PATTERN = /^[a-z]+_[a-z0-9_]+$/;

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isNumOrNull = (v: unknown) => v === null || isNum(v);
const isStrOrNull = (v: unknown) => v === null || typeof v === 'string';

/** Returns every problem found. An empty list means the catalog is valid. */
export function validateCatalog(data: unknown): string[] {
  const errors: string[] = [];
  if (typeof data !== 'object' || data === null) return ['catalog is not an object'];
  const c = data as Partial<Catalog>;

  if (!isNum(c.catalog_version) || c.catalog_version < 1) errors.push('catalog_version must be a number >= 1');
  if (!c.canvas || !isNum(c.canvas.width) || !isNum(c.canvas.height)) errors.push('canvas must have width and height');
  if (!Array.isArray(c.layer_order)) errors.push('layer_order must be a list');
  if (!Array.isArray(c.items)) return [...errors, 'items must be a list'];

  for (const slot of SLOTS) {
    if (Array.isArray(c.layer_order) && !c.layer_order.includes(slot)) errors.push(`layer_order is missing "${slot}"`);
  }
  for (const layer of ['back', 'base']) {
    if (Array.isArray(c.layer_order) && !c.layer_order.includes(layer)) errors.push(`layer_order is missing "${layer}"`);
  }

  const ids = new Map<string, number>();
  const unlocks = new Map<string, string>();

  c.items.forEach((item: CatalogItem, i) => {
    const where = `item ${i} (${item?.id ?? 'no id'})`;
    if (typeof item !== 'object' || item === null) {
      errors.push(`${where}: not an object`);
      return;
    }
    // id
    if (typeof item.id !== 'string' || !ID_PATTERN.test(item.id)) {
      errors.push(`${where}: id must be lowercase a-z, 0-9 and _ only`);
    } else {
      if (ids.has(item.id)) errors.push(`${where}: duplicate id (also item ${ids.get(item.id)})`);
      ids.set(item.id, i);
      if (!item.id.startsWith(`${item.slot}_`)) errors.push(`${where}: id must start with its slot "${item.slot}_"`);
    }
    if (typeof item.name !== 'string' || item.name.trim() === '') errors.push(`${where}: name is missing`);
    if (!SLOTS.includes(item.slot)) errors.push(`${where}: unknown slot "${item.slot}"`);

    // format and files
    const isBackground = item.slot === 'background';
    const expectedFormat = isBackground ? 'lottie' : 'svg';
    if (item.format !== expectedFormat) errors.push(`${where}: format must be "${expectedFormat}"`);
    if (item.file !== `${item.id}.${expectedFormat}`) errors.push(`${where}: file must be "${item.id}.${expectedFormat}"`);
    if (item.back_file !== null && item.back_file !== `${item.id}_back.svg`) {
      errors.push(`${where}: back_file must be null or "${item.id}_back.svg"`);
    }
    if (isBackground && item.back_file !== null) errors.push(`${where}: backgrounds can't have a back_file`);

    // position and size
    if (!isNum(item.x) || !isNum(item.y)) errors.push(`${where}: x and y must be numbers`);
    if (!isNumOrNull(item.back_x) || !isNumOrNull(item.back_y)) errors.push(`${where}: back_x and back_y must be numbers or null`);
    if (item.back_file === null && (item.back_x != null || item.back_y != null)) {
      errors.push(`${where}: has back_x/back_y but no back_file`);
    }
    for (const f of ['w', 'h', 'back_w', 'back_h'] as const) {
      if (!isNumOrNull(item[f]) || (isNum(item[f]) && item[f] <= 0)) errors.push(`${where}: ${f} must be a positive number or null`);
    }
    if (item.rotation !== undefined && !isNum(item.rotation)) errors.push(`${where}: rotation must be a number`);

    // motion
    if (!MOTIONS.includes(item.motion)) errors.push(`${where}: unknown motion "${item.motion}"`);
    if (isBackground !== (item.motion === 'lottie_loop')) errors.push(`${where}: only backgrounds use motion "lottie_loop"`);
    if (item.motion_preset !== undefined) {
      if (!MOTION_PRESETS.includes(item.motion_preset)) errors.push(`${where}: unknown motion_preset "${item.motion_preset}"`);
      if (item.motion !== 'code_loop') errors.push(`${where}: motion_preset needs motion "code_loop"`);
    }

    // the rest
    if (!RARITIES.includes(item.rarity)) errors.push(`${where}: unknown rarity "${item.rarity}"`);
    if (!TIERS.includes(item.tier_required)) errors.push(`${where}: unknown tier_required "${item.tier_required}"`);
    if (typeof item.bundled !== 'boolean') errors.push(`${where}: bundled must be true or false`);
    if (typeof item.app !== 'string') errors.push(`${where}: app is missing`);
    if (!isStrOrNull(item.hash) || !isStrOrNull(item.back_hash)) errors.push(`${where}: hash and back_hash must be text or null`);

    // unlock
    if (item.unlock !== null) {
      if (typeof item.unlock !== 'string' || !UNLOCK_PATTERN.test(item.unlock)) {
        errors.push(`${where}: unlock must be null or app_rule, e.g. cliocus_streak_7`);
      } else {
        if (unlocks.has(item.unlock)) errors.push(`${where}: unlock "${item.unlock}" is also used by ${unlocks.get(item.unlock)}`);
        unlocks.set(item.unlock, item.id);
      }
    } else if (!item.bundled) {
      errors.push(`${where}: unlock is null (owned from the start) but the item isn't bundled`);
    }
  });

  // default loadout
  const loadout = c.default_loadout ?? {};
  if (!loadout.background) errors.push('default_loadout must have a background');
  for (const [slot, id] of Object.entries(loadout)) {
    const item = c.items.find((it) => it.id === id);
    if (!item) errors.push(`default_loadout.${slot}: unknown item "${id}"`);
    else if (item.slot !== slot) errors.push(`default_loadout.${slot}: "${id}" is a ${item.slot}`);
    else if (!item.bundled || item.unlock !== null) errors.push(`default_loadout.${slot}: "${id}" must be a starter item`);
  }

  return errors;
}
