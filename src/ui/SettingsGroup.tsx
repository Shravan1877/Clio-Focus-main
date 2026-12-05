// Settings group and row (DESIGN §10.19, mockup P1). Group: `label` inkMuted (4 inset), gap 6, above an info-card
// shell (surface, 2 line, 4 line edge, radius 18, padding 0/14/0/16). Row h42 (h50 with a control), gap 6 (10 next
// to a toggle), label `link` (15/800), value `rowValue` inkSoft, ChevronRight 18 `iconMuted`, 2 line divider above
// every row but the first. Tapping a row flashes `line` (DESIGN §12: rows flash line, no ripple).
import { ReactNode } from 'react';
import { Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { border, edge, radius, TypeVariant, usePalette } from '../theme';
import { ChevronRightIcon } from './icons';
import { T } from './T';

export function SettingsGroup({ label, children, style }: { label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <T v="label" color="inkMuted" style={{ paddingLeft: 4 }}>{label}</T>
      <View style={[{
        backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line, borderBottomWidth: edge.button,
        borderRadius: radius.lg, paddingLeft: 16, paddingRight: 14,
      }, style]}>
        {children}
      </View>
    </View>
  );
}

export function SettingsRow({ label, value, chevron = true, onPress, control, first, labelV = 'link' }: {
  label: string;
  value?: string;
  chevron?: boolean;
  onPress?: () => void;
  control?: ReactNode;     // a Toggle or Segmented at the end of the row (h50)
  first?: boolean;         // no divider above
  labelV?: TypeVariant;
}) {
  const palette = usePalette();
  const style = (pressed: boolean): ViewStyle => ({
    height: control ? 50 : 42, flexDirection: 'row', alignItems: 'center', gap: control ? 10 : 6,
    borderTopWidth: first ? 0 : border, borderTopColor: palette.line,
    backgroundColor: pressed ? palette.line : undefined,
  });
  const body = (
    <>
      <T v={labelV} style={{ flex: 1 }}>{label}</T>
      {control}
      {value !== undefined ? <T v="rowValue" color="inkSoft">{value}</T> : null}
      {onPress && chevron ? <ChevronRightIcon size={18} color={palette.iconMuted} stroke={2.4} /> : null}
    </>
  );
  if (!onPress) return <View style={style(false)}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      accessibilityLabel={value !== undefined ? `${label}, ${value}` : label}
      style={({ pressed }) => style(pressed)}>
      {body}
    </Pressable>
  );
}
