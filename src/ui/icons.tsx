// Icons drawn exactly as in the mockup's inline SVGs (24 viewBox, round caps). Colours come from the caller.
import Svg, { Circle, Path } from 'react-native-svg';

type P = { size: number; color: string; stroke: number };
export type IconComponent = (p: P) => React.JSX.Element;
const base = (p: P) => ({ width: p.size, height: p.size, viewBox: '0 0 24 24', fill: 'none', stroke: p.color,
  strokeWidth: p.stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const MenuIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M4 7h16" /><Path d="M4 12h16" /><Path d="M4 17h10" /></Svg>
);
export const ChevronDownIcon = (p: P) => <Svg {...base(p)}><Path d="M6 9l6 6 6-6" /></Svg>;
export const ChevronRightIcon = (p: P) => <Svg {...base(p)}><Path d="M9 6l6 6-6 6" /></Svg>;
export const ChevronLeftIcon = (p: P) => <Svg {...base(p)}><Path d="M15 5l-7 7 7 7" /></Svg>;
export const CheckIcon = (p: P) => <Svg {...base(p)}><Path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>;
export const PauseIcon = (p: P) => <Svg {...base(p)}><Path d="M9 6v12" /><Path d="M15 6v12" /></Svg>;
// not in the mockup: a rounded triangle in the same stroke style as the pause icon
export const PlayIcon = (p: P) => <Svg {...base(p)}><Path d="M8 5.5v13l10.5-6.5z" /></Svg>;
export const ClockIcon = (p: P) => (
  <Svg {...base(p)}><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3 2" /></Svg>
);
// T7 menu tiles (mockup): stats, goals, settings, talk to clio
export const StatsIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M6 20v-8" /><Path d="M12 20V5" /><Path d="M18 20v-5" /></Svg>
);
export const TargetIcon = (p: P) => (
  <Svg {...base(p)}><Circle cx={12} cy={12} r={8.5} /><Circle cx={12} cy={12} r={4.5} /><Circle cx={12} cy={12} r={0.8} /></Svg>
);
export const SlidersIcon = (p: P) => (
  <Svg {...base(p)}>
    <Path d="M4 7h9" /><Path d="M18 7h2" /><Path d="M4 17h3" /><Path d="M12 17h8" />
    <Circle cx={15.5} cy={7} r={2.5} /><Circle cx={9.5} cy={17} r={2.5} />
  </Svg>
);
export const MessageIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" /></Svg>
);
