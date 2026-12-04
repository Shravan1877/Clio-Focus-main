// Speech chip: 2 line, radius 16, padding 9/16, speech type. Face `surface`; T3's rest panel uses `bg` (mockup).
import { useWindowDimensions, View } from 'react-native';
import { border, ColorKey, light, radius, shadow, usePalette } from '../theme';
import { T } from './T';

export function SpeechChip({ text, face = 'surface', onTeal }: { text: string; face?: ColorKey; onTeal?: boolean }) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const { width } = useWindowDimensions();
  return (
    <View style={{
      maxWidth: width - 48, borderWidth: border, borderColor: palette.line, borderRadius: radius.speech,
      paddingVertical: 9, paddingHorizontal: 16, backgroundColor: onTeal ? light.bg : palette[face],
      boxShadow: onTeal ? shadow.card : undefined,
    }}>
      <T v="speech" center fixed={onTeal}>{text}</T>
    </View>
  );
}
