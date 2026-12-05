// The public API of clio-cosmetics (CLAUDE.md section 9). Nothing else is exported.
// Still to come: syncNow (phase 9).

export { addArt } from './assets/art';
export { Clio, type ClioProps } from './render/Clio';
export { initCosmetics, reportAchievement, useCosmetics, type UseCosmetics } from './runtime/phone';
export { CosmeticsProvider } from './ui/CosmeticsProvider';
export { Wardrobe, type Goal, type WardrobeProps } from './ui/Wardrobe';
export type { InitOptions } from './runtime/core';
export type { CatalogItem, Loadout, Slot } from './catalog/types';
