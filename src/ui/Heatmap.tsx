// S1 heatmap (DESIGN §10.23, mockup S1): 7 rows (mon–sun) × 24 cells, 10×10, radius 3, gap 2; day label 24 wide
// (gap 6), hour labels every 6 h under it (14 tall, 4 down, 30 in). Colours: ramp step 0–4 (`heatLevels`).
// First appear: columns fade in left → right, 10 ms stagger (160 each, ~400 total). Range change: the new map
// crossfades over the old one, 300 ms. Reduce motion: no fades.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { copy } from '../copy';
import { motion, radius, usePalette } from '../theme';
import { T } from './T';

const CELL = 10;
const GAP = 2;
const LABEL_W = 24;
const LABEL_GAP = 6;
const HOURS = 24;
const STAGGER = 10;
const XFADE = 300;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);
const HEAT = ['heat0', 'heat1', 'heat2', 'heat3', 'heat4'] as const;

function Grid({ levels, cols }: { levels: number[][]; cols?: Animated.Value[] }) {
  const palette = usePalette();
  return (
    <View style={{ gap: GAP }}>
      {levels.map((row, d) => (
        <View key={d} style={{ flexDirection: 'row', alignItems: 'center', gap: LABEL_GAP }}>
          <View style={{ width: LABEL_W }}>
            <T v="heatDay" color="inkMuted">{copy.days[d]}</T>
          </View>
          <View style={{ flexDirection: 'row', gap: GAP }}>
            {row.map((lvl, h) => {
              const style = { width: CELL, height: CELL, borderRadius: radius.mini, backgroundColor: palette[HEAT[lvl]] };
              return cols
                ? <Animated.View key={h} style={[style, { opacity: cols[h] }]} />
                : <View key={h} style={style} />;
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

export function Heatmap({ levels }: { levels: number[][] }) {
  const reduceMotion = useReduceMotion();
  const cols = useRef(Array.from({ length: HOURS }, () => new Animated.Value(reduceMotion ? 1 : 0))).current;
  const top = useRef(new Animated.Value(1)).current;
  const [prev, setPrev] = useState<number[][] | null>(null);
  const last = useRef(levels);

  // first appear: columns left → right
  useEffect(() => {
    if (reduceMotion) { cols.forEach((c) => c.setValue(1)); return; }
    const a = Animated.stagger(STAGGER, cols.map((c) =>
      Animated.timing(c, { toValue: 1, duration: motion.fast, easing: ease(motion.easeOut), useNativeDriver: true })));
    a.start();
    return () => a.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // range change: the old map stays underneath while the new one fades in on top
  useEffect(() => {
    if (last.current === levels) return;
    const old = last.current;
    last.current = levels;
    if (reduceMotion) { setPrev(null); return; }
    setPrev(old);
    top.setValue(0);
    const a = Animated.timing(top, { toValue: 1, duration: XFADE, easing: ease(motion.easeOut), useNativeDriver: true });
    a.start(({ finished }) => { if (finished) setPrev(null); });
    return () => a.stop();
  }, [levels, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ gap: GAP }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View>
        {prev ? <View style={{ position: 'absolute', left: 0, top: 0 }}><Grid levels={prev} /></View> : null}
        <Animated.View style={{ opacity: top }}>
          <Grid levels={levels} cols={cols} />
        </Animated.View>
      </View>
      <View style={{ height: 14, marginTop: 4, marginLeft: LABEL_W + LABEL_GAP }}>
        {copy.stats.hours.map((label, i) => (
          <View key={label} style={{ position: 'absolute', left: i * 6 * (CELL + GAP) }}>
            <T v="micro" color="inkMuted">{label}</T>
          </View>
        ))}
      </View>
    </View>
  );
}
