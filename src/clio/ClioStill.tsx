// A still Clio for sizes under 48 (G1 reply header, 24): the mood's own Lottie held on the first frame of its
// resting loop. Never moves. No PNGs (Sravan, 5 Dec 2026).
import LottieView from 'lottie-react-native';
import type { AnimationObject } from 'lottie-react-native';
import { View } from 'react-native';
import { clio, Mood } from './registry';

export function ClioStill({ mood, width, decorative }: { mood: Mood; width: number; decorative?: boolean }) {
  const { anim, segments, ratio } = clio[mood];
  const [ip, op] = segments.total;
  const frame = segments.seg.loop?.[0] ?? ip;
  return (
    <View
      accessible={!decorative}
      accessibilityRole="image"
      accessibilityLabel={decorative ? undefined : `clio, ${mood}`}
      style={{ width, height: width * ratio }}
    >
      <LottieView
        source={anim as unknown as AnimationObject}
        autoPlay={false}
        loop={false}
        progress={(frame - ip) / (op - ip)}
        style={{ width, height: width * ratio }}
        resizeMode="contain"
      />
    </View>
  );
}
