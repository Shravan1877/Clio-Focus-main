# Cliocus spec · part 05 · theme

## 5. `src/theme.ts` (write exactly this)

```ts
import { useColorScheme } from 'react-native';
import { useSettings } from './store/settings';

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

// variant: [fontFamily, size, lineHeight, letterSpacing], copied from the mockup (design/, CLAUDE.md rule 10).
// lineHeight null = the mockup sets none (CSS "normal") → the font's own line height.
export const type = {
  timer:      [font.w900, 84, 84, 0],      // 84 / 1, tabular: each digit in a fixed cell
  hero:       [font.w900, 64, 67.2, 0],    // 64 / 1.05
  display:    [font.w900, 36, 39.6, 0],    // 36 / 1.1
  h1:         [font.w900, 30, 33, 0],      // 30 / 1.1
  h1card:     [font.w900, 26, 29.9, 0],    // 26 / 1.15
  stat:       [font.w900, 24, 27.6, 0],    // 24 / 1.15
  cardTitle:  [font.w900, 21, 23.1, 0],    // 21 / 1.1
  sheetTitle: [font.w900, 20, null, 0],
  button:     [font.w900, 19, null, 0.38], // tracking .02em
  choice:     [font.w900, 18, 20.7, 0],    // 18 / 1.15
  header:     [font.w900, 18, null, 0],
  onbSub:     [font.w700, 19, 26.6, 0],    // 19 / 1.4
  clioLine:   [font.w600, 18, 26.1, 0],    // 18 / 1.45
  clioReply:  [font.w500, 16.5, 26.4, 0],  // 16.5 / 1.6
  speech:     [font.w700, 16, null, 0],
  speechWrap: [font.w700, 16, 21.6, 0],   // 16 / 1.35, O2's speech chip (mockup)
  body:       [font.w600, 16, 23.2, 0],    // 16 / 1.45
  value:      [font.w800, 20, null, 0],    // input and stepper values (tabular)
  row:        [font.w800, 16, null, 0],
  rowValue:   [font.w700, 15, null, 0],    // settings values
  link:       [font.w800, 15, null, 0],
  cardSub:    [font.w600, 15, 21.75, 0],  // 15 / 1.45, O3/O4 speech card sub (mockup)
  sub:        [font.w600, 15, null, 0],    // G1 target line, stepper unit (mockup)
  chip:       [font.w800, 14, null, 0],    // subject chip, T5 "left at" chip
  label:      [font.w800, 13, null, 0],
  noteLg:     [font.w600, 14, null, 0],    // G1 "tracking, no target" (mockup)
  note:       [font.w600, 12, null, 0],
  micro:      [font.w800, 11, null, 0],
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

// Reads the `theme` setting from the settings store (an explicit `theme` overrides it).
export function usePalette(override?: ThemeSetting): Palette {
  const setting = useSettings((s) => s.settings.theme);
  const theme = override ?? setting;
  const scheme = useColorScheme();
  return theme === 'dark' || (theme === 'system' && scheme === 'dark') ? dark : light;
}
```

Android ignores `fontWeight` on custom fonts, so weight is always chosen by `fontFamily`. Never set `fontWeight`. Sizes, line heights and tracking are the mockup's (rule 10); where the mockup sets no line height, the token's is `null` and `T` leaves it to the font (CSS "normal"). `chip` (14/800) is the mockup's subject chip and T5 chip text. Dynamic Type: text scales with the system font size except `timer`, `hero` and `display` (`allowFontScaling={false}`); at large sizes screens scroll and buttons grow taller.

`usePalette(override?)` (in `src/theme.ts`, reads the settings store): returns `dark` if the `theme` setting is `dark`, or `system` and `useColorScheme()` is `dark`; otherwise `light`. Brand teal screens (onboarding, goal editor, G2) ignore it and always use `light` + `brand`. Status bar: dark content on teal and paper, light on night.
