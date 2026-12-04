// A still PNG Clio, for sizes under 48 (G1 reply header) and exported images (DESIGN §3.5). Never moves.
import { Image } from 'react-native';
import { clio, Mood } from './registry';

export function ClioStill({ mood, width, decorative }: { mood: Mood; width: number; decorative?: boolean }) {
  const { png } = clio[mood];
  const asset = Image.resolveAssetSource(png);
  const ratio = asset?.width && asset.height ? asset.height / asset.width : clio[mood].ratio;
  return (
    <Image
      source={png}
      style={{ width, height: width * ratio }}
      resizeMode="contain"
      accessibilityLabel={decorative ? undefined : `clio, ${mood}`}
    />
  );
}
