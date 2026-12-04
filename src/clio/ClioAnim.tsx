import { useEffect, useState } from 'react';
import { AccessibilityInfo, Image, View } from 'react-native';
import LottieView from 'lottie-react-native';
import { clio, Mood } from './registry';

type Props = { mood: Mood; width: number; loop?: boolean; autoPlay?: boolean };

export function ClioAnim({ mood, width, loop = true, autoPlay = true }: Props) {
  const [reduceMotion, setReduceMotion] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
  }, []);

  const entry = clio[mood];
  const label = `clio, ${mood}`;

  if (entry.kind === 'lottie') {
    return (
      <View accessible accessibilityLabel={label}>
        <LottieView
          source={entry.src}
          autoPlay={reduceMotion ? false : autoPlay}
          loop={loop}
          progress={reduceMotion ? 0 : undefined}
          style={{ width, height: width * entry.ratio }}
        />
      </View>
    );
  }

  const asset = Image.resolveAssetSource(entry.src);
  const ratio = asset?.width && asset.height ? asset.height / asset.width : 1;
  return (
    <Image
      source={entry.src}
      style={{ width, height: width * ratio }}
      resizeMode="contain"
      accessibilityLabel={label}
    />
  );
}
