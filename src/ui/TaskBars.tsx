// S1 task bars (v1.1: by task; archived and deleted tasks keep their bars) (DESIGN §10.24, mockup S1): per row, name and value (`chip`, 14/800, space-between), then 6 below
// a bar h12, radius 6, track `line`, fill `teal500` + 3 inner bottom `teal700`, width relative to the top task.
// Rows 12 apart (the card's gap). Grow from 0 on first appear (600 easeOut, 60 stagger); range change 420.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { motion, usePalette } from '../theme';
import { T } from './T';

export interface TaskBar { key: string; name: string; value: string; share: number }

const H = 12;
const INNER = 3;
const STAGGER = 60;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

function Row({ bar, delay, duration }: { bar: TaskBar; delay: number; duration: number }) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const [w, setW] = useState(0);
  const v = useRef(new Animated.Value(reduceMotion ? bar.share : 0)).current;

  useEffect(() => {
    if (reduceMotion) { v.setValue(bar.share); return; }
    const a = Animated.timing(v, { toValue: bar.share, duration, delay, easing: ease(motion.easeOut), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [bar.share, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`${bar.name}, ${bar.value}`}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T v="chip" numberOfLines={1} style={{ flexShrink: 1 }}>{bar.name}</T>
        <T v="chip">{bar.value}</T>
      </View>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={{ height: H, borderRadius: H / 2, backgroundColor: palette.line, overflow: 'hidden' }}>
        <Animated.View style={{
          height: H, borderRadius: H / 2, backgroundColor: palette.teal500, overflow: 'hidden',
          width: v.interpolate({ inputRange: [0, 1], outputRange: [0, w] }),
        }}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: INNER, backgroundColor: palette.teal700 }} />
        </Animated.View>
      </View>
    </View>
  );
}

export function TaskBars({ bars }: { bars: TaskBar[] }) {
  // the bars' first appearance grows over 600 with a stagger; rows that come in on a range change, 420
  const [appeared, setAppeared] = useState(false);
  useEffect(() => { setAppeared(true); }, []);
  return (
    <>
      {bars.map((b, i) => (
        <Row key={b.key} bar={b}
          delay={appeared ? 0 : i * STAGGER}
          duration={appeared ? motion.medium : motion.slow} />
      ))}
    </>
  );
}
