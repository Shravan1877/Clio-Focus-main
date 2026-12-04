// Icons drawn exactly as in the mockup's inline SVGs (24 viewBox, round caps). Colours come from the caller.
import Svg, { Circle, Path } from 'react-native-svg';

type P = { size: number; color: string; stroke: number };
const base = (p: P) => ({ width: p.size, height: p.size, viewBox: '0 0 24 24', fill: 'none', stroke: p.color,
  strokeWidth: p.stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const MenuIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M4 7h16" /><Path d="M4 12h16" /><Path d="M4 17h10" /></Svg>
);
export const ChevronDownIcon = (p: P) => <Svg {...base(p)}><Path d="M6 9l6 6 6-6" /></Svg>;
export const PauseIcon = (p: P) => <Svg {...base(p)}><Path d="M9 6v12" /><Path d="M15 6v12" /></Svg>;
// not in the mockup: a rounded triangle in the same stroke style as the pause icon
export const PlayIcon = (p: P) => <Svg {...base(p)}><Path d="M8 5.5v13l10.5-6.5z" /></Svg>;
export const ClockIcon = (p: P) => (
  <Svg {...base(p)}><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3 2" /></Svg>
);
