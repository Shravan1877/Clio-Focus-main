// Segmented control (DESIGN §10.15, mockup O3/S1/P1). 2 line, radius 14, padding 4 (3 compact), gap 4;
// fill surface on paper, bg inside teal cards. Segment h40 (36 on S1, 30 compact). Selected: bookFace, 2 bookBorder,
// 3 bookEdge, radius 10, text ink (size per screen, `textV`). Unselected: no fill, inkSoft. The selected pill slides, 240 easeOut.
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { selection } from '../services/haptics';
import { border, edge, light, motion, radius, TypeVariant, usePalette } from '../theme';
import { T } from './T';

type Props<K extends string> = {
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  height?: number;        // 40 default, 36 on S1, 30 compact
  compact?: boolean;
  onTeal?: boolean;       // inside a teal-screen card: light palette, bg fill
  textV?: TypeVariant;    // mockup: O3 link (15), S1 chip (14), P1 label (13)
};

const GAP = 4;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function Segmented<K extends string>({ options, value, onChange, height = 40, compact, onTeal, textV = 'label' }: Props<K>) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const reduceMotion = useReduceMotion();
  const padding = compact ? 3 : 4;
  const h = compact ? 30 : height;
  const [w, setW] = useState(0);   // inner width
  const segW = options.length ? (w - GAP * (options.length - 1)) / options.length : 0;
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  useEffect(() => {
    if (!segW) return;
    const to = index * (segW + GAP);
    if (!placed.current || reduceMotion) { x.setValue(to); placed.current = true; return; }
    Animated.timing(x, { toValue: to, duration: motion.base, easing: ease(motion.easeOut), useNativeDriver: true }).start();
  }, [index, segW, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row', gap: GAP, padding, borderWidth: border, borderColor: palette.line, borderRadius: radius.tile,
        backgroundColor: onTeal ? light.bg : palette.surface,
      }}
      onLayout={(e) => setW(e.nativeEvent.layout.width - 2 * (padding + border))}
    >
      {segW ? (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', top: padding, left: padding, width: segW, height: h, borderRadius: radius.segment,
          backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
          borderBottomWidth: edge.small, borderBottomColor: palette.bookEdge, transform: [{ translateX: x }],
        }} />
      ) : null}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="tab" accessibilityState={{ selected: on }}
            onPress={() => { if (!on) { selection(); onChange(o.key); } }}
            style={{ flex: 1, height: h, alignItems: 'center', justifyContent: 'center' }}>
            <T v={textV} color={on ? 'ink' : 'inkSoft'} fixed={onTeal}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
