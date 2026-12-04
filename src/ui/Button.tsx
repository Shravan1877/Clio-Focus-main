// Primary button (DESIGN §10.1). Max one per screen; none while the timer runs. Impact-light haptic on release (§14).
import { Pressable, View } from 'react-native';
import { light as hapticLight } from '../services/haptics';
import { brand, edge, light, radius, shadow, usePalette } from '../theme';
import { T } from './T';

type Props = {
  label: string;
  onPress: () => void;
  onTeal?: boolean;
  disabled?: boolean;
};

const HEIGHT = 60;
const EDGE = edge.button;

export function Button({ label, onPress, onTeal, disabled }: Props) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  // Disabled on paper/night: line face, line-strong edge, ink-muted label, no highlight.
  // Disabled on teal: the normal button at 55% opacity, no elevation.
  const flat = disabled && !onTeal;
  const face = flat ? palette.line : palette.orange500;
  const edgeColor = flat ? palette.lineStrong : palette.orange700;
  return (
    <Pressable
      onPress={() => { hapticLight(); onPress(); }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={{ height: HEIGHT, opacity: disabled && onTeal ? 0.55 : 1 }}
    >
      {({ pressed }) => (
        <View
          style={{
            height: pressed ? HEIGHT - EDGE : HEIGHT,
            marginTop: pressed ? EDGE : 0,
            borderRadius: radius.lg,
            backgroundColor: face,
            borderBottomWidth: pressed ? 0 : EDGE,
            borderBottomColor: edgeColor,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxShadow: onTeal && !disabled ? shadow.button : undefined,
          }}
        >
          {flat ? null : (
            <View
              pointerEvents="none"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, backgroundColor: brand.highlight }}
            />
          )}
          <T v="button" color={flat ? 'inkMuted' : 'onAccent'} center fixed={onTeal}>
            {label}
          </T>
        </View>
      )}
    </Pressable>
  );
}
