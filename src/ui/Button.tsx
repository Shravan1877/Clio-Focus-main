import { Pressable, View } from 'react-native';
import { light, radius, shadow, usePalette } from '../theme';
import { T } from './T';

type Props = {
  label: string;
  onPress: () => void;
  kind: 'primary' | 'secondary';
  onTeal?: boolean;
  disabled?: boolean;
};

const HEIGHT = 60;
const EDGE = 4;

export function Button({ label, onPress, kind, onTeal, disabled }: Props) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const face = kind === 'primary' ? palette.orange500 : palette.teal500;
  const edge = kind === 'primary' ? palette.orange700 : palette.teal700;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={{ height: HEIGHT, opacity: disabled ? 0.45 : 1 }}
    >
      {({ pressed }) => (
        <View
          style={{
            height: pressed ? HEIGHT - EDGE : HEIGHT,
            marginTop: pressed ? EDGE : 0,
            borderRadius: radius.lg,
            backgroundColor: face,
            borderBottomWidth: pressed ? 0 : EDGE,
            borderBottomColor: edge,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxShadow: onTeal ? shadow.button : undefined,
          }}
        >
          <View
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: 'rgba(255,255,255,.28)' }}
          />
          <T v="button" color="ink" center>
            {label}
          </T>
        </View>
      )}
    </Pressable>
  );
}
