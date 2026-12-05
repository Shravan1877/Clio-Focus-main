// Pure: reads a Lottie file's markers into the DESIGN.md §13.2 segment names. No React Native imports.

export interface LottieJson {
  fr: number;
  ip: number;
  op: number;
  w: number;
  h: number;
  markers?: { cm: string; tm: number; dr: number }[];
}

export type SegmentName =
  | 'in' | 'loop' | 'loop_alt' | 'out'
  | 'hop_crouch' | 'hop_air' | 'hop_land'
  | 'lean_in' | 'lean_loop' | 'lean_out';

export type Segment = [start: number, end: number]; // frames, as LottieView.play(start, end) takes them

// The delivered files use `intro` / `idle` for `in` / `loop` (logged in PHASES.md, phase 2A).
const ALIASES: Record<SegmentName, string[]> = {
  in: ['in', 'intro'],
  loop: ['loop', 'idle'],
  loop_alt: ['loop_alt'],
  out: ['out'],
  hop_crouch: ['hop_crouch'],
  hop_air: ['hop_air'],
  hop_land: ['hop_land'],
  lean_in: ['lean_in'],
  lean_loop: ['lean_loop'],
  lean_out: ['lean_out'],
};

export interface Segments {
  fr: number;
  total: [number, number];                       // [ip, op]
  seg: Partial<Record<SegmentName, Segment>>;    // `loop` is always present
}

export function readSegments(anim: LottieJson): Segments {
  const markers = anim.markers ?? [];
  const seg: Partial<Record<SegmentName, Segment>> = {};
  (Object.keys(ALIASES) as SegmentName[]).forEach((name) => {
    const m = markers.find((x) => ALIASES[name].includes(x.cm.trim().toLowerCase()));
    if (m) seg[name] = [m.tm, m.tm + m.dr];
  });
  // No loop marker: loop over whatever follows `in`, or the whole file.
  if (!seg.loop) seg.loop = [seg.in ? seg.in[1] : anim.ip, anim.op];
  return { fr: anim.fr, total: [anim.ip, anim.op], seg };
}

export const segmentMs = (s: Segments, name: SegmentName) => {
  const x = s.seg[name];
  return x ? ((x[1] - x[0]) / s.fr) * 1000 : null;
};

// Names from `required` the file doesn't have (after aliases).
export const missingSegments = (s: Segments, required: SegmentName[], anim: LottieJson) =>
  required.filter((n) => !(anim.markers ?? []).some((m) => ALIASES[n].includes(m.cm.trim().toLowerCase())));

/** The frame a still Clio holds: the first frame of its resting loop (as reduce motion shows it). */
export const loopStillFrame = (s: Segments) => s.seg.loop![0];
