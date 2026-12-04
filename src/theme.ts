import { useColorScheme } from 'react-native';

export const light = {
  bg: '#F5F1E8', surface: '#FFFFFF', line: '#E5DFD0', lineStrong: '#D6CEBC',
  ink: '#2B2622', inkSoft: '#5C554B', inkMuted: '#766E62', iconMuted: '#9A9284', linkUnderline: '#C9C1B0',
  orange500: '#F5821F', orange700: '#C9650F', orange300: '#EFAE73', orange200: '#F6C79C', orange100: '#FDE6CF',
  teal500: '#39AAAA', teal700: '#2B8888', teal300: '#8DBFB5', teal200: '#A8D2CA', teal100: '#DCEDE9', tealInk: '#2B5E5E',
  dim: 'rgba(43,38,34,0.45)',
};
export const dark: typeof light = {
  bg: '#121722', surface: '#1A2030', line: '#2A3244', lineStrong: '#2E3648',
  ink: '#EDE9E0', inkSoft: '#9AA0AD', inkMuted: '#9AA0AD', iconMuted: '#6F7686', linkUnderline: '#2A3244',
  orange500: '#F5821F', orange700: '#C9650F', orange300: '#4A3420', orange200: '#4A3420', orange100: '#2E2318',
  teal500: '#39AAAA', teal700: '#2B8888', teal300: '#3A6666', teal200: '#2C5050', teal100: '#1D3333', tealInk: '#EDE9E0',
  dim: 'rgba(0,0,0,0.55)',
};
export type Palette = typeof light;

export const brand = {
  tealBg: '#02919C', tealGlow: '#029DA9', shadowTone: 'rgba(0,50,60,0.30)',
  decoFill: 'rgba(255,255,255,0.13)', decoRing: 'rgba(255,255,255,0.22)', decoLine: 'rgba(255,255,255,0.32)',
  white: '#FFFFFF',
};

export const shadow = {
  card: '0 8px 24px rgba(0,50,60,0.22)',
  button: 'inset 0 2px 0 rgba(255,255,255,0.28), 0 10px 20px rgba(0,50,60,0.28)',
  focus: '0 0 0 3px rgba(255,255,255,0.6), 0 12px 32px rgba(0,50,60,0.28)',
};

export const radius = { pill: 27, circle: 26, lg: 18, md: 16, tile: 15, sm: 14, chip: 12, book: 6, pip: 5 };
export const space = { xs: 6, s: 8, m: 10, l: 12, xl: 14, x2: 18, x3: 22, x4: 26, x5: 28 };
export const pad = { screen: 20, onboarding: 24, ctaBottom: 44 };

export const font = {
  w500: 'Nunito_500Medium', w600: 'Nunito_600SemiBold', w700: 'Nunito_700Bold',
  w800: 'Nunito_800ExtraBold', w900: 'Nunito_900Black',
};

// variant: [fontFamily, size, lineHeight, letterSpacing]
export const type = {
  display:   [font.w900, 36, 40, 0],
  h1:        [font.w900, 30, 34, 0],
  h1card:    [font.w900, 26, 30, 0],
  digits:    [font.w900, 84, 92, 0],
  button:    [font.w900, 19, 22, 0.4],
  cardTitle: [font.w900, 21, 24, 0],
  section:   [font.w900, 20, 24, 0],
  bodyLg:    [font.w600, 18, 26, 0],
  body:      [font.w600, 16, 23, 0],
  bodyBold:  [font.w700, 19, 26, 0],
  item:      [font.w800, 16, 20, 0],
  label:     [font.w800, 13, 17, 0],
  micro:     [font.w800, 11, 14, 0.66],
  small:     [font.w600, 12, 16, 0],
  link:      [font.w800, 15, 20, 0],
} as const;
export type TypeVariant = keyof typeof type;

export type ThemeSetting = 'system' | 'light' | 'dark';

// PHASE 2: read the `theme` setting from the settings store instead of defaulting to 'system'.
export function usePalette(theme: ThemeSetting = 'system'): Palette {
  const scheme = useColorScheme();
  return theme === 'dark' || (theme === 'system' && scheme === 'dark') ? dark : light;
}
