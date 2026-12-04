import { useColorScheme } from 'react-native';

// Semantic tokens, DESIGN.md §5.1 (paper) and night. Brand teal screens always use `light`.
export const light = {
  bg: '#F5F1E8', surface: '#FFFFFF', line: '#E5DFD0', lineStrong: '#D6CEBC',
  ink: '#2B2622', inkSoft: '#5C554B', inkMuted: '#766E62', iconMuted: '#9A9284', linkUnderline: '#C9C1B0',
  scrim: 'rgba(43,38,34,0.45)', contactShadow: 'rgba(43,38,34,0.14)',
  bookFace: '#DCEDE9', bookBorder: '#A8D2CA', bookEdge: '#8DBFB5',
  tint: '#FDE6CF', tintBorder: '#F6C79C', tintEdge: '#EFAE73',
  heat0: '#E5DFD0', heat1: '#DCEDE9', heat2: '#A8D2CA', heat3: '#8DBFB5', heat4: '#39AAAA',
  // accents (§5.2), the same in every theme
  orange500: '#F5821F', orange700: '#C9650F', teal500: '#39AAAA', teal700: '#2B8888', onAccent: '#2B2622',
};
export const dark: typeof light = {
  bg: '#121722', surface: '#1A2030', line: '#2A3244', lineStrong: '#3A4458',
  ink: '#EDE9E0', inkSoft: '#BFC3CC', inkMuted: '#9AA0AD', iconMuted: '#6F7686', linkUnderline: '#2E3648',
  scrim: 'rgba(0,0,0,0.55)', contactShadow: 'rgba(0,0,0,0.40)',
  bookFace: '#1D3333', bookBorder: '#2C5050', bookEdge: '#3A6666',
  tint: '#2E2318', tintBorder: '#4A3420', tintEdge: '#6A4A28',
  heat0: '#2A3244', heat1: '#1D3333', heat2: '#2C5050', heat3: '#3A6666', heat4: '#39AAAA',
  orange500: '#F5821F', orange700: '#C9650F', teal500: '#39AAAA', teal700: '#2B8888', onAccent: '#2B2622',
};
export type Palette = typeof light;
export type ColorKey = keyof Palette;

// Brand teal (§5.3), fixed in every theme.
export const brand = {
  tealBg: '#02919C', tealGlow: '#029DA9', glowMid: 'rgba(2,157,169,0.6)', track: 'rgba(0,50,60,0.28)',
  oval: 'rgba(0,50,60,0.30)', textShadow: 'rgba(0,50,60,0.25)',
  decoFill: 'rgba(255,255,255,0.13)', decoRing: 'rgba(255,255,255,0.22)', decoLine: 'rgba(255,255,255,0.32)',
  white: '#FFFFFF', highlight: 'rgba(255,255,255,0.28)',
};

// Teal-only elevation (§8.1). Paper and night have no UI shadows.
export const shadow = {
  card: '0 8px 24px rgba(0,50,60,0.22)',
  button: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 10px 20px rgba(0,50,60,0.28)',
  focus: '0 0 0 3px rgba(255,255,255,0.6), 0 12px 32px rgba(0,50,60,0.28)',
  wipe: '0 -8px 24px rgba(0,50,60,0.22)',
  clioDrop: 'drop-shadow(0px 14px 28px rgba(0,50,60,0.30))', // Clio canvas on teal (float tier)
};

export const radius = { mini: 3, book: 6, segment: 10, chip: 12, tile: 14, speech: 16, lg: 18, notif: 22, full: 9999 };
export const border = 2;                                  // every border is 2
export const edge = { card: 5, button: 4, small: 3 };     // darker bottom edges (§7.6)
// 4-pt base plus half steps (§7.3). Use as space[12].
export const space = { 4: 4, 6: 6, 8: 8, 10: 10, 12: 12, 14: 14, 16: 16, 18: 18, 20: 20, 22: 22, 24: 24, 28: 28 } as const;
export const pad = { screen: 20, onboarding: 24, sheet: 24, sheetTop: 10, ctaBottom: 44, ctaBottomNote: 30 };

export const font = {
  w500: 'Nunito_500Medium', w600: 'Nunito_600SemiBold', w700: 'Nunito_700Bold',
  w800: 'Nunito_800ExtraBold', w900: 'Nunito_900Black',
};

// variant: [fontFamily, size, lineHeight, letterSpacing]  (§6)
export const type = {
  timer:      [font.w900, 84, 92, 0],   // tabular: each digit in a fixed cell
  hero:       [font.w900, 64, 68, 0],
  display:    [font.w900, 36, 40, 0],
  h1:         [font.w900, 30, 33, 0],
  h1card:     [font.w900, 26, 30, 0],
  stat:       [font.w900, 24, 28, 0],
  cardTitle:  [font.w900, 21, 24, 0],
  sheetTitle: [font.w900, 20, 24, 0],
  button:     [font.w900, 19, 22, 0.38],
  choice:     [font.w900, 18, 21, 0],
  header:     [font.w900, 18, 22, 0],
  onbSub:     [font.w700, 19, 27, 0],
  clioLine:   [font.w600, 18, 26, 0],
  clioReply:  [font.w500, 16.5, 26, 0],
  speech:     [font.w700, 16, 22, 0],
  body:       [font.w600, 16, 23, 0],
  value:      [font.w800, 20, 24, 0],   // input and stepper values (tabular)
  row:        [font.w800, 16, 20, 0],
  rowValue:   [font.w700, 15, 19, 0],   // settings values
  link:       [font.w800, 15, 19, 0],
  label:      [font.w800, 13, 16, 0],
  note:       [font.w600, 12, 17, 0],
  micro:      [font.w800, 11, 14, 0],
} as const;
export type TypeVariant = keyof typeof type;

// Motion tokens (§12.2). Pass the bezier arrays to Easing.bezier(...).
export const motion = {
  fast: 160, base: 240, medium: 420, slow: 600, slower: 700,
  easeOut: [0.2, 0.8, 0.2, 1], easeIn: [0.5, 0, 0.9, 0.4], easeInOut: [0.45, 0, 0.25, 1],
  springPop: { stiffness: 420, damping: 28, mass: 1 },
  springLand: { stiffness: 260, damping: 24, mass: 1 },
  springSheet: { stiffness: 300, damping: 35, mass: 1 },
} as const;

// ClioStage hover tiers (§12.3.2): rise in dp, period in ms, tilt in degrees.
export const hover = {
  float:   { rise: 10, period: 3200, tilt: 1.5 },
  ambient: { rise: 3, period: 4000, tilt: 0 },
  focus:   { rise: 2, period: 5000, tilt: 0 },
} as const;
export type HoverTier = keyof typeof hover;

// Clio canvas widths (§3.4)
export const clioSize = {
  reply: 24, peek: 84, o3: 120, focus: 120, timer: 130, left: 170, o1: 220, o4: 240, won: 260,
} as const;

export type ThemeSetting = 'system' | 'light' | 'dark';

// PHASE 2: read the `theme` setting from the settings store instead of defaulting to 'system'.
export function usePalette(theme: ThemeSetting = 'system'): Palette {
  const scheme = useColorScheme();
  return theme === 'dark' || (theme === 'system' && scheme === 'dark') ? dark : light;
}
