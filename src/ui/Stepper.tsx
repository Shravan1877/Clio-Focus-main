// Stepper (DESIGN §10.16, mockup O3): the Field shell (surface, 2 line, radius 18, h60) with padding 0/8, gap 8.
// 40 buttons at either side (surface, 2 line, radius 14, icon 18 at stroke 2.4, as in the mockup), then the value
// (`value`, tabular) and the unit (`sub` inkSoft), baseline-aligned, gap 6. Long press repeats.
import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { copy } from '../copy';
import { selection } from '../services/haptics';
import { border, light, radius, usePalette } from '../theme';
import { MinusIcon, PlusIcon, type IconComponent } from './icons';
import { T } from './T';

type Props = {
  value: number; min: number; max: number; step: number; unit: string;
  onChange: (v: number) => void;
  onTeal?: boolean;
};

const REPEAT_MS = 90;

export function Stepper({ value, min, max, step, unit, onChange, onTeal }: Props) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  // the latest value for the repeat timer
  const latest = useRef(value);
  latest.current = value;
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);

  const bump = (dir: 1 | -1) => {
    const next = Math.max(min, Math.min(max, latest.current + dir * step));
    if (next === latest.current) { stop(); return; }
    latest.current = next;
    selection();
    onChange(next);
  };

  const button = (dir: 1 | -1, I: IconComponent, label: string) => {
    const disabled = dir < 0 ? value <= min : value >= max;
    return (
      <Pressable
        onPress={() => bump(dir)}
        onLongPress={() => { stop(); timer.current = setInterval(() => bump(dir), REPEAT_MS); }}
        onPressOut={stop}
        disabled={disabled}
        hitSlop={2}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
      >
        {({ pressed }) => (
          <View style={{
            width: 40, height: 40, borderRadius: radius.tile, borderWidth: border, borderColor: palette.line,
            backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center',
            opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.94 : 1 }],
          }}>
            <I size={18} color={palette.ink} stroke={2.4} />
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityValue={{ text: `${value} ${unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => bump(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={{
        height: 60, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8,
        borderRadius: radius.lg, borderWidth: border, borderColor: palette.line, backgroundColor: palette.surface,
      }}
    >
      {button(-1, MinusIcon, copy.a11y.less)}
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6 }}>
        <T v="value" fixed={onTeal} style={{ fontVariant: ['tabular-nums'] }}>{value}</T>
        <T v="sub" color="inkSoft" fixed={onTeal}>{unit}</T>
      </View>
      {button(1, PlusIcon, copy.a11y.more)}
    </View>
  );
}
