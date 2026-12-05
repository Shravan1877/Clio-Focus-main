// Speech chip: 2 line, radius 16, padding 9/16, speech type. Face `surface`; T3's rest panel uses `bg` (mockup).
import { useWindowDimensions, View } from 'react-native';
import { border, ColorKey, light, radius, shadow, TypeVariant, usePalette } from '../theme';
import { T } from './T';

export function SpeechChip({ text, face = 'surface', onTeal, v = 'speech' }: {
  text: string; face?: ColorKey; onTeal?: boolean; v?: TypeVariant;   // O2: speechWrap (line height 1.35, mockup)
}) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const { width } = useWindowDimensions();
  return (
    <View style={{
      maxWidth: width - 48, borderWidth: border, borderColor: palette.line, borderRadius: radius.speech,
      paddingVertical: 9, paddingHorizontal: 16, backgroundColor: onTeal ? light.bg : palette[face],
      boxShadow: onTeal ? shadow.card : undefined,
    }}>
      <T v={v} center fixed={onTeal}>{text}</T>
    </View>
  );
}
