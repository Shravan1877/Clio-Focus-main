// Segmented control (DESIGN §10.15, mockup O3/S1/P1). 2 line, radius 14, padding 4 (3 compact), gap 4;
// fill surface on paper, bg inside teal cards. Segment h40 (36 on S1, 30 compact). Selected: bookFace, 2 bookBorder,
// 3 bookEdge, radius 10, text ink (size per screen, `textV`). Unselected: no fill, inkSoft. The selected pill slides, 240 easeOut.
// `inline` (mockup P1, a control at the end of a settings row): content-sized segments h30, padding 0/12, gap 2;
// container padding 3, radius 12, fill bg; pill radius 9. The pill slides and resizes to the picked segment.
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
  inline?: boolean;       // P1 row control (mockup)
};

const GAP = 4;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function Segmented<K extends string>(props: Props<K>) {
  return props.inline ? <InlineSegmented {...props} /> : <FullSegmented {...props} />;
}

function FullSegmented<K extends string>({ options, value, onChange, height = 40, compact, onTeal, textV = 'label' }: Props<K>) {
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

const IN = { pad: 3, gap: 2, h: 30, segPad: 12 };

function InlineSegmented<K extends string>({ options, value, onChange, textV = 'label' }: Props<K>) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const [boxes, setBoxes] = useState<Record<string, { x: number; w: number }>>({});
  const index = Math.max(0, options.findIndex((o) => o.key === value));
  const box = boxes[options[index]?.key ?? ''];
  const x = useRef(new Animated.Value(0)).current;
  const w = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  useEffect(() => {
    if (!box) return;
    if (!placed.current || reduceMotion) { x.setValue(box.x); w.setValue(box.w); placed.current = true; return; }
    // width can't use the native driver, so x shares the JS driver
    const cfg = { duration: motion.base, easing: ease(motion.easeOut), useNativeDriver: false };
    Animated.parallel([Animated.timing(x, { toValue: box.x, ...cfg }), Animated.timing(w, { toValue: box.w, ...cfg })]).start();
  }, [box?.x, box?.w, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View accessibilityRole="tablist" style={{
      flexDirection: 'row', gap: IN.gap, padding: IN.pad, borderWidth: border, borderColor: palette.line,
      borderRadius: radius.chip, backgroundColor: palette.bg,
    }}>
      {box ? (
        <Animated.View pointerEvents="none" style={{
          position: 'absolute', top: IN.pad, left: 0, width: w, height: IN.h, borderRadius: radius.segmentRow,
          backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
          borderBottomWidth: edge.small, borderBottomColor: palette.bookEdge, transform: [{ translateX: x }],
        }} />
      ) : null}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <Pressable key={o.key} accessibilityRole="tab" accessibilityState={{ selected: on }}
            onPress={() => { if (!on) { selection(); onChange(o.key); } }}
            onLayout={(e) => {
              const { x: lx, width } = e.nativeEvent.layout;
              setBoxes((b) => ({ ...b, [o.key]: { x: lx, w: width } }));
            }}
            // the selected pill's 2 border sits inside the segment, so every segment pads 12 + 2
            style={{ height: IN.h, paddingHorizontal: IN.segPad + border, alignItems: 'center', justifyContent: 'center' }}>
            <T v={textV} color={on ? 'ink' : 'inkSoft'}>{o.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}
