// Motion with Reanimated (CLAUDE.md 5.5): Clio's idle and the code_loop presets.
// Everything pauses when `active` is false: the still prop, the app in the background,
// or the phone's "reduce motion" setting.

import { useEffect, useState, type ReactNode } from 'react';
import { AppState, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import type { MotionPreset } from '../catalog/types';
import { idlePose, LOOP_MS, presetPose } from './motionMath';

/** Hidden only when we know the app is in the background. ("unknown" at start-up counts as visible.) */
const isVisible = (state: string | null | undefined) => state !== 'background' && state !== 'inactive';

/** True while motion should run. */
export function useMotionActive(still: boolean | undefined): boolean {
  const reduced = useReducedMotion();
  const [appVisible, setAppVisible] = useState(isVisible(AppState.currentState));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppVisible(isVisible(s)));
    return () => sub.remove();
  }, []);
  return !still && !reduced && appVisible;
}

/** 0 → 1 over `ms`, repeating while active. Eases back to rest when stopped. */
function useLoop(active: boolean, ms: number): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) {
      t.value = 0;
      t.value = withRepeat(withTiming(1, { duration: ms, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(t);
      t.value = 0;
    }
    return () => cancelAnimation(t);
  }, [active, ms, t]);
  return t;
}

interface MovingProps {
  active: boolean;
  /** Canvas → screen scale. */
  k: number;
  style: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Clio and her worn items: slow bob and squash, anchored at the bottom of Clio. */
export function IdleMotion({ active, k, style, children, origin }: MovingProps & { origin: { x: number; y: number } }) {
  const t = useLoop(active, LOOP_MS.idle);
  const animated = useAnimatedStyle(() => {
    const p = idlePose(t.value);
    return { transform: [{ translateY: p.y * k }, { scaleX: p.scaleX }, { scaleY: p.scaleY }] };
  });
  return (
    <Animated.View style={[style, { transformOrigin: [origin.x * k, origin.y * k, 0] }, animated]}>{children}</Animated.View>
  );
}

/** One code_loop item (and its back part) moving with its preset. */
export function PresetMotion({ active, k, style, children, preset }: MovingProps & { preset: MotionPreset }) {
  const t = useLoop(active, LOOP_MS[preset]);
  const animated = useAnimatedStyle(() => {
    const p = presetPose(preset, t.value);
    return { transform: [{ translateX: p.x * k }, { translateY: p.y * k }, { rotate: `${p.rotate}deg` }] };
  });
  return <Animated.View style={[style, animated]}>{children}</Animated.View>;
}
