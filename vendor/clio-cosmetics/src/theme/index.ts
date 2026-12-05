// Clio's brand for the kit's screens (CLAUDE.md 10.3): paper, orange and teal; midnight
// blue in dark mode with the same teal. Rounded shapes; buttons with hard 4px tinted shadows.
// Display type is Outfit ExtraBold (Fredoka and Baloo are banned).

import { useFonts } from 'expo-font';
import { Outfit_800ExtraBold } from '@expo-google-fonts/outfit/800ExtraBold';
import { useColorScheme } from 'react-native';
import type { Rarity } from '../catalog/types';

export interface Palette {
  background: string;
  card: string;
  text: string;
  muted: string;
  border: string;
  orange: string;
  orangeShadow: string;
  teal: string;
  tealShadow: string;
  /** Locked-item silhouettes. */
  locked: string;
  overlay: string;
  onAccent: string;
}

export const LIGHT: Palette = {
  background: '#F5F1E8', // paper
  card: '#FFFDF8',
  text: '#2B2A28',
  muted: '#77736B',
  border: '#E6DECD',
  orange: '#F5821F',
  orangeShadow: '#B85A0C',
  teal: '#39AAAA',
  tealShadow: '#1F7373',
  locked: '#C9C0AE',
  overlay: 'rgba(43, 42, 40, 0.55)',
  onAccent: '#FFFFFF',
};

export const DARK: Palette = {
  background: '#141B33', // midnight blue
  card: '#1E2747',
  text: '#F5F1E8',
  muted: '#A9B0C8',
  border: '#2E3860',
  orange: '#F5821F',
  orangeShadow: '#8F470A',
  teal: '#39AAAA',
  tealShadow: '#1A5E5E',
  locked: '#3B4670',
  overlay: 'rgba(5, 8, 20, 0.72)',
  onAccent: '#FFFFFF',
};

export const RADIUS = { tile: 18, card: 24, pill: 999 };

/** The hard, un-blurred shadow under buttons, in pixels. */
export const SHADOW_OFFSET = 4;

export const RARITY_LABEL: Record<Rarity, string> = { common: 'Common', rare: 'Rare', epic: 'Epic', legendary: 'Legendary' };

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? DARK : LIGHT;
}

export const DISPLAY_FONT = 'Outfit_800ExtraBold';

/** Loads the display font. Until it's ready, text falls back to the system bold. */
export function useBrandFonts(): boolean {
  const [loaded] = useFonts({ [DISPLAY_FONT]: Outfit_800ExtraBold });
  return loaded;
}

/** Style for headings. */
export const display = { fontFamily: DISPLAY_FONT, fontWeight: '800' as const };
