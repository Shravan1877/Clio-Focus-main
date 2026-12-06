// O4 notifications (CLAUDE.md 17, mockup O4). clio_flustered 240, float, `in`, glow 480, motion lines .36 → 50 →
// speech card with tail. "allow" → Android permission prompt → onboarded → wipe to T1, whatever the answer;
// "not now" → the same without asking. Wipe (DESIGN §12.8 O4 → T1): card and Clio fade out (160) while a paper/night
// circle grows from the tap point (600 easeInOut, leading edge shadow.wipe).
import { useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClioStage } from '../../src/clio/ClioStage';
import { useReduceMotion } from '../../src/clio/useReduceMotion';
import { copy } from '../../src/copy';
import { requestNotifications } from '../../src/services/notifications';
import { useSettings } from '../../src/store/settings';
import { useTimer } from '../../src/store/timer';
import { clioSize, motion, pad, shadow, usePalette } from '../../src/theme';
import { Button } from '../../src/ui/Button';
import { OnbTopBar, StepIn } from '../../src/ui/Onboarding';
import { QuietLink } from '../../src/ui/QuietLink';
import { SpeechCard } from '../../src/ui/SpeechCard';

const ease = (b: readonly number[]) => Easing.bezier(b[0], b[1], b[2], b[3]);

export default function Notify() {
  const router = useRouter();
  // O2, one O3 per picked goal (deadlines, Sravan 6 Dec 2026), then this step
  const { n } = useLocalSearchParams<{ n?: string }>();
  const steps = 2 + Math.max(1, Number(n) || 1);
  const palette = usePalette();
  const reduceMotion = useReduceMotion();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const touch = useRef({ x: width / 2, y: height / 2 });
  const [wipe, setWipe] = useState<{ x: number; y: number; r: number } | null>(null);
  const grow = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const busy = useRef(false);

  const finish = async (ask: boolean) => {
    if (busy.current) return;
    busy.current = true;
    if (ask) useTimer.setState({ notifGranted: await requestNotifications() });
    await useSettings.getState().update('onboarded', true);
    if (reduceMotion) { router.replace('/'); return; }
    const { x, y } = touch.current;
    const r = Math.max(Math.hypot(x, y), Math.hypot(width - x, y), Math.hypot(x, height - y), Math.hypot(width - x, height - y));
    setWipe({ x, y, r });
    Animated.parallel([
      Animated.timing(fade, { toValue: 0, duration: motion.fast, useNativeDriver: true }),
      Animated.timing(grow, { toValue: 1, duration: motion.slow, easing: ease(motion.easeInOut), useNativeDriver: true }),
    ]).start(() => router.replace('/'));
  };

  return (
    <View style={{ flex: 1 }} onTouchStart={(e: GestureResponderEvent) => {
      touch.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
    }}>
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <OnbTopBar step={steps} steps={steps} />
        <StepIn style={{ alignItems: 'center', justifyContent: 'center', gap: 50, paddingHorizontal: pad.onboarding }}>
          <ClioStage mood="flustered" width={clioSize.o4} tier="float" surface="teal" intro glow={480} motionLines={0.36} />
          <SpeechCard tail title={copy.notify.title} sub={copy.notify.sub} subV="cardSub" gap={8} />
        </StepIn>
        <View style={{ paddingTop: 24, paddingHorizontal: pad.onboarding, paddingBottom: 40, gap: 18, alignItems: 'center' }}>
          <View style={{ alignSelf: 'stretch' }}>
            <Button onTeal label={copy.notify.allow} onPress={() => finish(true)} />
          </View>
          <QuietLink fixed label={copy.notify.notNow} onPress={() => finish(false)} />
        </View>
      </Animated.View>
      {wipe ? (
        <View pointerEvents="auto" style={{ position: 'absolute', top: -insets.top, left: 0, width, height, overflow: 'hidden' }}>
          <Animated.View style={{
            position: 'absolute', left: wipe.x - wipe.r, top: wipe.y - wipe.r, width: wipe.r * 2, height: wipe.r * 2,
            borderRadius: wipe.r, backgroundColor: palette.bg, boxShadow: shadow.wipe, transform: [{ scale: grow }],
          }} />
        </View>
      ) : null}
    </View>
  );
}
