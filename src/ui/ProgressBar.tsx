// h12, radius 6. teal: track line, fill teal500 + 3 inner bottom teal700 (mockup). orange and onboarding per DESIGN §10.17.
// `animate`: `from` → value over 700 ms easeOut (onboarding 420). Without it the width is set directly (the timer bar, every second).
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { brand, light, motion, usePalette } from '../theme';

type Variant = 'teal' | 'orange' | 'onboarding';
const H = 12;
const INNER = 3;

export function ProgressBar({ value, variant = 'teal', width, animate, from = 0 }: {
  value: number; variant?: Variant; width?: number; animate?: boolean;
  from?: number;   // with `animate`: the old value the fill starts at
}) {
  const themed = usePalette();
  const palette = variant === 'onboarding' ? light : themed;
  const v = Math.max(0, Math.min(1, value));
  const [w, setW] = useState(width ?? 0);
  const anim = useRef(new Animated.Value(animate ? Math.max(0, Math.min(1, from)) : v)).current;

  useEffect(() => {
    if (!animate) { anim.setValue(v); return; }
    Animated.timing(anim, {
      toValue: v, duration: variant === 'onboarding' ? motion.medium : motion.slower,
      easing: Easing.bezier(...(motion.easeOut as unknown as [number, number, number, number])), useNativeDriver: false,
    }).start();
  }, [v, animate]); // eslint-disable-line react-hooks/exhaustive-deps

  const track = variant === 'onboarding' ? brand.track : palette.line;
  const fill = variant === 'teal' ? palette.teal500 : variant === 'orange' ? palette.orange500 : light.bg;
  const inner = variant === 'teal' ? palette.teal700 : variant === 'orange' ? palette.orange700 : light.line;

  return (
    <View
      onLayout={width ? undefined : (e) => setW(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      style={{ width, height: H, borderRadius: H / 2, backgroundColor: track, overflow: 'hidden' }}
    >
      <Animated.View style={{
        height: H, borderRadius: H / 2, backgroundColor: fill, overflow: 'hidden',
        width: anim.interpolate({ inputRange: [0, 1], outputRange: [0, w] }),
      }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: INNER, backgroundColor: inner }} />
      </Animated.View>
    </View>
  );
}
