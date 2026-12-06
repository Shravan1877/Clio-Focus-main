// Round dots (Tasks mockup): one per planned round, the first `done` filled. Circle, 2 ring.
// Live: filled teal-500 + `dotEdge` ring, empty = `dotEdge` ring only. Done (struck, TS1 "done today"): all
// `bookEdge`, fill and ring. Sizes: 8 (T1 chip, gap 3), 10 (rows, T6, T4; gap 4), 14 (task sheet stepper, gap 6).
// `popIndex`: that dot fills with a spring pop after `popDelay` ms (T4: 120 ms; the sheet's + : 160 ms pop in).
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { copy, fill } from '../copy';
import { dots as dotList } from '../core/tasks';
import { border, motion, usePalette } from '../theme';

const GAP = { 8: 3, 10: 4, 14: 6 } as const;

export function RoundDots({ done, planned, size = 10, tone = 'live', popIndex, popDelay = 0, popIn }: {
  done: number; planned: number | null; size?: 8 | 10 | 14; tone?: 'live' | 'done';
  popIndex?: number;   // fills with a pop (T4)
  popDelay?: number;
  popIn?: boolean;     // a dot added after mount scales in (task sheet stepper)
}) {
  const list = dotList(done, planned);
  if (!list.length) return null;
  return (
    <View accessible accessibilityLabel={fill(copy.a11y.dots, { done, planned: planned ?? 0 })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: GAP[size], flex: 0 }}>
      {list.map((on, i) => (
        <Dot key={i} on={on} size={size} tone={tone} pop={i === popIndex} popDelay={popDelay} popIn={popIn} />
      ))}
    </View>
  );
}

function Dot({ on, size, tone, pop, popDelay, popIn }: {
  on: boolean; size: number; tone: 'live' | 'done'; pop: boolean; popDelay: number; popIn?: boolean;
}) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const scale = useRef(new Animated.Value(popIn && !reduceMotion ? 0.4 : 1)).current;
  const filled = useRef(new Animated.Value(pop && !reduceMotion ? 0 : 1)).current;
  useEffect(() => {
    if (reduceMotion) return;
    if (popIn) Animated.spring(scale, { toValue: 1, ...motion.springPop, useNativeDriver: true }).start();
    if (pop) {
      const t = setTimeout(() => {
        filled.setValue(1);
        scale.setValue(1.3);
        Animated.spring(scale, { toValue: 1, ...motion.springPop, useNativeDriver: true }).start();
      }, popDelay);
      return () => clearTimeout(t);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ring = tone === 'done' ? palette.bookEdge : palette.dotEdge;
  const face = tone === 'done' ? palette.bookEdge : palette.teal500;
  return (
    <Animated.View style={{
      width: size, height: size, borderRadius: size / 2, borderWidth: border, borderColor: ring,
      overflow: 'hidden', transform: [{ scale }],
    }}>
      {on ? <Animated.View style={{ flex: 1, backgroundColor: face, opacity: filled }} /> : null}
    </Animated.View>
  );
}
