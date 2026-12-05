// Entering content (DESIGN §12.7): fade, optionally rising 12, after `delay` once `show` turns true.
// Turning `show` off fades it out over 200. Reduce motion: shown and hidden at once.
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, LayoutChangeEvent, StyleProp, ViewStyle } from 'react-native';
import { useReduceMotion } from '../clio/useReduceMotion';
import { motion } from '../theme';

const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function FadeIn({ show = true, delay = 0, duration = motion.base, rise = true, appear = true, children, style, onLayout }: {
  show?: boolean; delay?: number; duration?: number; rise?: boolean;
  appear?: boolean;   // false: already shown on mount (no entrance), later changes still animate
  children: ReactNode; style?: StyleProp<ViewStyle>; onLayout?: (e: LayoutChangeEvent) => void;
}) {
  const reduceMotion = useReduceMotion();
  const v = useRef(new Animated.Value(show && (reduceMotion || !appear) ? 1 : 0)).current;
  const first = useRef(true);
  useEffect(() => {
    const skip = first.current && !appear;
    first.current = false;
    if (!show) {
      // leaving: fade out over 200 (nothing to fade on mount or with reduce motion)
      if (skip || reduceMotion) { v.setValue(0); return; }
      const out = Animated.timing(v, { toValue: 0, duration: 200, easing: ease(motion.easeIn), useNativeDriver: true });
      out.start();
      return () => out.stop();
    }
    if (reduceMotion || skip) { v.setValue(1); return; }
    const a = Animated.timing(v, { toValue: 1, duration, delay, easing: ease(motion.easeOut), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [show, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Animated.View
      onLayout={onLayout}
      pointerEvents={show ? 'box-none' : 'none'}
      style={[style, {
        opacity: v,
        transform: rise ? [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] : [],
      }]}
    >
      {children}
    </Animated.View>
  );
}
