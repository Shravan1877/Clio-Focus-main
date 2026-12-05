// A rounded button with a hard 4px tinted shadow (CLAUDE.md 10.3). Pressing it sinks
// it onto its shadow. Drawn with two layers, so the shadow is crisp on Android too.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { display, RADIUS, SHADOW_OFFSET, usePalette } from '../theme';

interface Props {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary';
  disabled?: boolean;
  testID?: string;
}

export function Button({ label, onPress, kind = 'primary', disabled, testID }: Props) {
  const p = usePalette();
  const [down, setDown] = useState(false);
  const face = kind === 'primary' ? p.orange : p.card;
  const shadow = kind === 'primary' ? p.orangeShadow : p.tealShadow;
  const color = kind === 'primary' ? p.onAccent : p.text;
  const sink = down ? SHADOW_OFFSET : 0;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      style={[styles.wrap, { opacity: disabled ? 0.5 : 1 }]}
    >
      <View style={[styles.shadow, { backgroundColor: shadow }]} />
      <View
        style={[
          styles.face,
          { backgroundColor: face, borderColor: shadow, transform: [{ translateY: sink }, { translateX: sink }] },
        ]}
      >
        <Text style={[styles.label, display, { color }]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingRight: SHADOW_OFFSET, paddingBottom: SHADOW_OFFSET, minWidth: 120 },
  shadow: {
    position: 'absolute',
    left: SHADOW_OFFSET,
    top: SHADOW_OFFSET,
    right: 0,
    bottom: 0,
    borderRadius: RADIUS.pill,
  },
  face: { borderRadius: RADIUS.pill, borderWidth: 2, paddingVertical: 12, paddingHorizontal: 22, alignItems: 'center' },
  label: { fontSize: 16, letterSpacing: 0.3 },
});
