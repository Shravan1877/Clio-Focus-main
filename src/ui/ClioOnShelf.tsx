// Phase 2 stack area: a shelf line with Clio standing on it, feet on the shelf (BookStack replaces it in Phase 3).
import { View } from 'react-native';
import { ClioStage, feetInset } from '../clio/ClioStage';
import type { Mood } from '../clio/registry';
import { border, ColorKey, HoverTier, usePalette } from '../theme';

export function ClioOnShelf({ mood, width, tier, shelfW, shelfColor = 'line', intro }: {
  mood: Mood; width: number; tier: HoverTier; shelfW: number; shelfColor?: ColorKey; intro?: boolean;
}) {
  const palette = usePalette();
  return (
    <View style={{ alignItems: 'center' }}>
      <ClioStage mood={mood} width={width} tier={tier} intro={intro} style={{ marginBottom: -feetInset(width, mood) }} />
      <View style={{ width: shelfW, height: border, borderRadius: 1, backgroundColor: palette[shelfColor] }} />
    </View>
  );
}
