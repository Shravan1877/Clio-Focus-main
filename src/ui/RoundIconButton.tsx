// 52 circle, surface, 2 line, 4 line bottom edge; icon 22 at stroke 2.8. Pressed: the edge collapses.
import { ComponentType } from 'react';
import { Pressable, View } from 'react-native';
import { border, edge, usePalette } from '../theme';

type Icon = ComponentType<{ size: number; color: string; stroke: number }>;
const SIZE = 52;

export function RoundIconButton({ icon: I, onPress, label }: { icon: Icon; onPress: () => void; label: string }) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{ height: SIZE }}>
      {({ pressed }) => (
        <View style={{
          width: SIZE, height: pressed ? SIZE - edge.button + border : SIZE, marginTop: pressed ? edge.button - border : 0,
          borderRadius: SIZE / 2, backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line,
          borderBottomWidth: pressed ? border : edge.button, alignItems: 'center', justifyContent: 'center',
        }}>
          <I size={22} color={palette.ink} stroke={2.8} />
        </View>
      )}
    </Pressable>
  );
}
