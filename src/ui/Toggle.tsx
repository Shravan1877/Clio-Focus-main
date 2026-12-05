// Toggle (DESIGN §10.17, mockup P1): 52×32, radius 16, padding 0/3. On: teal500 track, 3 teal700 bottom edge,
// 24 bg knob on the right. Off: line track, 3 lineStrong edge, knob on the left. Knob and track 200 ms easeOut.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { edge, motion, usePalette } from '../theme';

const W = 52;
const H = 32;
const KNOB = 24;
const PAD = 3;
const TRAVEL = W - 2 * PAD - KNOB;
const DURATION = 200;
const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const p = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) { p.setValue(value ? 1 : 0); return; }
    // colours can't use the native driver, so the knob shares the JS driver with the track
    Animated.timing(p, { toValue: value ? 1 : 0, duration: DURATION, easing: ease(motion.easeOut), useNativeDriver: false }).start();
  }, [value, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Pressable onPress={() => onChange(!value)} hitSlop={6}
      accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }}>
      <Animated.View style={{
        width: W, height: H, borderRadius: H / 2, paddingHorizontal: PAD, justifyContent: 'center',
        backgroundColor: p.interpolate({ inputRange: [0, 1], outputRange: [palette.line, palette.teal500] }),
        borderBottomWidth: edge.small,
        borderBottomColor: p.interpolate({ inputRange: [0, 1], outputRange: [palette.lineStrong, palette.teal700] }),
      }}>
        <Animated.View style={{
          width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: palette.bg,
          transform: [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [0, TRAVEL] }) }],
        }} />
      </Animated.View>
    </Pressable>
  );
}
