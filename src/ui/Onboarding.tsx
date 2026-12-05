// Shared onboarding pieces (CLAUDE.md 17, DESIGN §10.6, §12.8 "Onboarding step").
// OnbTopBar: h56, padding 0/24, gap 16: back (or close in the goal editor) icon button in the teal style + the
// onboarding progress bar, which grows from the previous step's width (420). StepIn: a step's content comes in
// from x +24 and fades, 240 easeOut, 120 after the step starts; coming back to a step mirrors it (from x −24).
import { ReactNode, useCallback, useRef } from 'react';
import { Animated, Easing, StyleProp, View, ViewStyle } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useReduceMotion } from '../clio/useReduceMotion';
import { copy } from '../copy';
import { motion, pad } from '../theme';
import { ChevronLeftIcon, CloseIcon } from './icons';
import { IconButton } from './IconButton';
import { ProgressBar } from './ProgressBar';

export function OnbTopBar({ step, steps, close, onBack }: { step: number; steps: number; close?: boolean; onBack?: () => void }) {
  const router = useRouter();
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: pad.onboarding }}>
      <IconButton icon={close ? CloseIcon : ChevronLeftIcon} label={close ? copy.common.close : copy.common.back}
        onPress={onBack ?? (() => router.back())} onTeal />
      <View style={{ flex: 1 }}>
        <ProgressBar variant="onboarding" value={step / steps} from={(step - 1) / steps} animate />
      </View>
    </View>
  );
}

const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export function StepIn({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduceMotion = useReduceMotion();
  const v = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const from = useRef(new Animated.Value(24)).current;
  const visits = useRef(0);

  useFocusEffect(useCallback(() => {
    const back = visits.current > 0;
    visits.current += 1;
    if (reduceMotion) { v.setValue(1); return; }
    v.setValue(0);
    from.setValue(back ? -24 : 24);
    const a = Animated.timing(v, { toValue: 1, duration: motion.base, delay: 120, easing: ease(motion.easeOut), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [reduceMotion])); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={[{ flex: 1 }, style, {
      opacity: v,
      transform: [{ translateX: Animated.multiply(from, v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })) }],
    }]}>
      {children}
    </Animated.View>
  );
}
