// Icons drawn exactly as in the mockup's inline SVGs (24 viewBox, round caps). Colours come from the caller.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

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
// not in the mockup: the wardrobe menu row (PHASES 8.4), a coat hanger in the menu tiles' stroke style
export const HangerIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M12 7.5a2 2 0 1 1 2-2" /><Path d="M12 7.5v1.5L3 15.5a1 1 0 0 0 .6 1.8h16.8a1 1 0 0 0 .6-1.8L12 9" /></Svg>
);
// O2 choice tiles (mockup): ace exams, better at studies, build a biz, work
export const CapIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M2.5 9.5L12 5l9.5 4.5L12 14z" /><Path d="M6.5 11.5v4c0 1.6 2.5 3 5.5 3s5.5-1.4 5.5-3v-4" /></Svg>
);
export const BookIcon = (p: P) => (
  <Svg {...base(p)}>
    <Path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5z" /><Path d="M5 20.5A2.5 2.5 0 0 1 7.5 18H19v3H7.5" />
  </Svg>
);
export const TrendIcon = (p: P) => (
  <Svg {...base(p)}><Path d="M4 20h16" /><Path d="M5 16l4.5-4.5 3.5 3.5 6-6.5" /><Path d="M15 8.5h4v4" /></Svg>
);
export const BriefcaseIcon = (p: P) => (
  <Svg {...base(p)}>
    <Rect x={3} y={7} width={18} height={13} rx={3} /><Path d="M9 7V5.5A2.5 2.5 0 0 1 11.5 3h1A2.5 2.5 0 0 1 15 5.5V7" />
    <Path d="M3 13h18" />
  </Svg>
);
// O3 field and stepper (mockup)
export const CalendarIcon = (p: P) => (
  <Svg {...base(p)}>
    <Rect x={3.5} y={5} width={17} height={15.5} rx={3} /><Path d="M3.5 10h17" /><Path d="M8.5 3v4" /><Path d="M15.5 3v4" />
  </Svg>
);
export const MinusIcon = (p: P) => <Svg {...base(p)}><Path d="M5 12h14" /></Svg>;
export const PlusIcon = (p: P) => <Svg {...base(p)}><Path d="M12 5v14" /><Path d="M5 12h14" /></Svg>;
// goal editor close (not in the mockup): an x in the same stroke style
export const CloseIcon = (p: P) => <Svg {...base(p)}><Path d="M6 6l12 12" /><Path d="M18 6L6 18" /></Svg>;

// Tasks mockup: the T7 "tasks" row and TS1's "start" chip
export const TasksIcon = (p: P) => (
  <Svg {...base(p)}>
    <Circle cx={5.5} cy={7} r={1.2} /><Path d="M10 7h10" /><Circle cx={5.5} cy={12} r={1.2} /><Path d="M10 12h10" />
    <Circle cx={5.5} cy={17} r={1.2} /><Path d="M10 17h7" />
  </Svg>
);
export const StartIcon = (p: P) => <Svg {...base(p)}><Path d="M8 5.5v13l10-6.5z" /></Svg>;

// a goal kind's icon (O2 tiles; TS1 group headers, the task sheet's goal chips, T6 group labels)
export const GOAL_ICONS = { exams: CapIcon, studies: BookIcon, biz: TrendIcon, work: BriefcaseIcon } as const;
