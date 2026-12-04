export type Mood = 'neutral' | 'flustered' | 'excited' | 'focused' | 'unimpressed';

type Entry = { kind: 'png'; src: number } | { kind: 'lottie'; src: number; ratio: number };
export const clio: Record<Mood, Entry> = {
  neutral:     { kind: 'png', src: require('../../assets/clio/clio_neutral.png') },
  flustered:   { kind: 'png', src: require('../../assets/clio/clio_flustered.png') },
  excited:     { kind: 'png', src: require('../../assets/clio/clio_excited.png') },
  focused:     { kind: 'png', src: require('../../assets/clio/clio_neutral.png') },   // placeholder art
  unimpressed: { kind: 'png', src: require('../../assets/clio/clio_flustered.png') }, // placeholder art
};
