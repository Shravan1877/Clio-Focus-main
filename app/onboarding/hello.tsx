// O1 hello (CLAUDE.md 17, mockup O1): no top bar. clio_neutral 220, float, glow 440, motion lines .40 → 52 →
// speech card with tail → "ok". Entry timeline DESIGN §12.8: bubbles at 200 (layout), Clio rises from +24 at .9 with
// springLand at 240, lines at 600 (ClioStage), card at 840, button at 1000. pop() the first time O1 ever appears.
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ClioStage } from '../../src/clio/ClioStage';
import { useReduceMotion } from '../../src/clio/useReduceMotion';
import { copy } from '../../src/copy';
import { pop } from '../../src/services/sound';
import { useSettings } from '../../src/store/settings';
import { clioSize, motion, pad } from '../../src/theme';
import { Button } from '../../src/ui/Button';
import { FadeIn } from '../../src/ui/FadeIn';
import { SpeechCard } from '../../src/ui/SpeechCard';

export default function Hello() {
  const router = useRouter();
  const reduceMotion = useReduceMotion();
  const rise = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    const st = useSettings.getState();
    if (!st.settings.helloSeen) {
      pop();
      st.update('helloSeen', true);
    }
    if (reduceMotion) return;
    const a = Animated.sequence([Animated.delay(240), Animated.spring(rise, { toValue: 1, ...motion.springLand, useNativeDriver: true })]);
    a.start();
    return () => a.stop();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 52, paddingHorizontal: pad.onboarding }}>
        <Animated.View style={{
          opacity: rise.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
          transform: [
            { translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
            { scale: rise.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
          ],
        }}>
          <ClioStage mood="neutral" width={clioSize.o1} tier="float" surface="teal" glow={440} motionLines={0.4} />
        </Animated.View>
        <FadeIn delay={840} style={{ alignSelf: 'stretch' }}>
          <SpeechCard tail title={copy.hello.title} sub={copy.hello.sub} subV="onbSub" gap={6} />
        </FadeIn>
      </View>
      <FadeIn delay={1000} duration={200} rise={false}
        style={{ paddingHorizontal: pad.onboarding, paddingBottom: pad.ctaBottom }}>
        <Button onTeal label={copy.hello.cta} onPress={() => router.push('/onboarding/goals')} />
      </FadeIn>
    </View>
  );
}
