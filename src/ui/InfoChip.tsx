// h34, radius 12, surface, 2 line, padding 0/12, gap 8. Optional 8 dot or 16 icon (stroke 2.4).
import { ComponentType } from 'react';
import { Pressable, View } from 'react-native';
import { border, ColorKey, radius, usePalette } from '../theme';
import { T } from './T';

type Icon = ComponentType<{ size: number; color: string; stroke: number }>;

export function InfoChip({ text, dot, icon: I, v = 'label', onPress }: {
  text: string; dot?: ColorKey; icon?: Icon; v?: 'label' | 'chip'; onPress?: () => void;
}) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : 'text'}>
      <View style={{
        height: 34, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: radius.chip,
        backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line,
      }}>
        {dot ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: palette[dot] }} /> : null}
        {I ? <I size={16} color={palette.ink} stroke={2.4} /> : null}
        <T v={v} numberOfLines={1}>{text}</T>
      </View>
    </Pressable>
  );
}
