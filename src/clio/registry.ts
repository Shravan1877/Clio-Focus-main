import { LottieJson, readSegments, SegmentName, Segments } from './segments';

export type Mood = 'neutral' | 'focused' | 'excited' | 'flustered' | 'unimpressed' | 'peek';
export const MOODS: Mood[] = ['neutral', 'focused', 'excited', 'flustered', 'unimpressed', 'peek'];

// The .lottie files in assets/lottie/ are the masters. The app plays the same animation from
// assets/lottie/json/ (DESIGN §13.2 fallback JSON; a test checks they match) so code can read the markers.
// No PNGs (Sravan, 5 Dec 2026): every Clio, moving or still, comes from its own mood's Lottie.
const anim: Record<Mood, LottieJson> = {
  neutral: require('../../assets/lottie/json/clio_neutral.json'),
  focused: require('../../assets/lottie/json/clio_focused.json'),
  excited: require('../../assets/lottie/json/clio_excited.json'),
  flustered: require('../../assets/lottie/json/clio_flustered.json'),
  unimpressed: require('../../assets/lottie/json/clio_unimpressed.json'),
  peek: require('../../assets/lottie/json/clio_peek.json'),
};

export interface ClioEntry { anim: LottieJson; segments: Segments; ratio: number }

const entry = (m: Mood): ClioEntry => ({ anim: anim[m], segments: readSegments(anim[m]), ratio: anim[m].h / anim[m].w });

export const clio: Record<Mood, ClioEntry> = {
  neutral: entry('neutral'),
  focused: entry('focused'),
  excited: entry('excited'),
  flustered: entry('flustered'),
  unimpressed: entry('unimpressed'),
  peek: entry('peek'),
};

// Markers each file should have (DESIGN §13.3).
export const REQUIRED: Record<Mood, SegmentName[]> = {
  neutral: ['loop', 'loop_alt'],
  focused: ['loop', 'loop_alt', 'hop_crouch', 'hop_air', 'hop_land'],
  excited: ['in', 'loop', 'lean_in', 'lean_loop', 'lean_out'],
  flustered: ['in', 'loop', 'loop_alt'],
  unimpressed: ['in', 'loop', 'loop_alt'],
  peek: ['in', 'loop'],
};
