// 40×40, radius 14, 2 line, surface face; icon 20 at stroke 2.4. Pressed: scale .94 over 80 ms.
import { ComponentType, useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { border, light, radius, shadow, usePalette } from '../theme';

type Icon = ComponentType<{ size: number; color: string; stroke: number }>;

export function IconButton({ icon: I, onPress, label, onTeal, disabled }: {
  icon: Icon; onPress?: () => void; label: string; onTeal?: boolean; disabled?: boolean;
}) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.timing(scale, { toValue: v, duration: 80, useNativeDriver: true }).start();
  return (
    <Pressable onPress={onPress} onPressIn={() => to(0.94)} onPressOut={() => to(1)} hitSlop={2} disabled={disabled}
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}>
      <Animated.View style={{
        width: 40, height: 40, borderRadius: radius.tile, borderWidth: border, borderColor: palette.line,
        backgroundColor: onTeal ? light.bg : palette.surface, alignItems: 'center', justifyContent: 'center',
        boxShadow: onTeal ? shadow.card : undefined, transform: [{ scale }],
      }}>
        <I size={20} color={disabled ? palette.lineStrong : palette.ink} stroke={2.4} />
      </Animated.View>
    </Pressable>
  );
}
