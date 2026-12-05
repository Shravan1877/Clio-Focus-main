// Types for catalog.json (CLAUDE.md section 4).

export type Slot = 'headwear' | 'outfit' | 'prop' | 'pet' | 'background';
export const SLOTS: readonly Slot[] = ['headwear', 'outfit', 'prop', 'pet', 'background'];

export type Tier = 'free' | 'base' | 'mid' | 'top';
export const TIERS: readonly Tier[] = ['free', 'base', 'mid', 'top'];

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';
export const RARITIES: readonly Rarity[] = ['common', 'rare', 'epic', 'legendary'];

export type Motion = 'none' | 'code_loop' | 'lottie_loop';
export const MOTIONS: readonly Motion[] = ['none', 'code_loop', 'lottie_loop'];

export type MotionPreset = 'bob' | 'wobble' | 'shift' | 'orbit';
export const MOTION_PRESETS: readonly MotionPreset[] = ['bob', 'wobble', 'shift', 'orbit'];

export interface CatalogItem {
  id: string;
  name: string;
  slot: Slot;
  format: 'svg' | 'lottie';
  file: string;
  back_file: string | null;
  /** Top-left on the 700 × 700 canvas, from Cosmetics-Positions.md. Backgrounds are 0, 0. */
  x: number;
  y: number;
  back_x: number | null;
  back_y: number | null;
  /** Size on the canvas, read from the art by scripts/build-catalog.ts. null = art not made yet. */
  w: number | null;
  h: number | null;
  back_w: number | null;
  back_h: number | null;
  /** Degrees, default 0. Should be baked into the SVG instead. */
  rotation?: number;
  motion: Motion;
  /** Only for motion "code_loop". Default "bob". */
  motion_preset?: MotionPreset;
  rarity: Rarity;
  tier_required: Tier;
  bundled: boolean;
  app: string;
  /** Achievement key that grants it. null = owned from the start. */
  unlock: string | null;
  /** SHA-256 (hex) of the art file. null = art not made yet. */
  hash: string | null;
  back_hash: string | null;
}

/** Equipped item per slot. Background always has one. */
export type Loadout = Partial<Record<Slot, string>>;

export interface Catalog {
  catalog_version: number;
  updated: string;
  canvas: { width: number; height: number };
  layer_order: string[];
  default_loadout: Loadout;
  items: CatalogItem[];
  // Documentation-only fields (id_rules, fields, ...) are kept but not typed.
  [extra: string]: unknown;
}
