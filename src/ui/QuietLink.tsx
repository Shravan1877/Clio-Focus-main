// Quiet link (DESIGN §10.2, mockup): 15/800 ink, a 2 link-underline line under the text; pressed → ink underline.
import { Pressable, View } from 'react-native';
import { border, usePalette } from '../theme';
import { T } from './T';

export function QuietLink({ label, onPress, fixed }: { label: string; onPress: () => void; fixed?: boolean }) {
  const palette = usePalette(fixed ? 'light' : undefined);
  return (
    // the hit area reaches 44+ tall through hitSlop, so the link takes only its text's space (mockup spacing)
    <Pressable onPress={onPress} accessibilityRole="button" hitSlop={{ top: 14, bottom: 14, left: 8, right: 8 }}
      style={{ alignItems: 'center' }}>
      {({ pressed }) => (
        <View style={{ alignItems: 'stretch' }}>
          <T v="link" fixed={fixed}>{label}</T>
          <View style={{ height: border, borderRadius: 1, marginTop: 1, backgroundColor: pressed ? palette.ink : palette.linkUnderline }} />
        </View>
      )}
    </Pressable>
  );
}
