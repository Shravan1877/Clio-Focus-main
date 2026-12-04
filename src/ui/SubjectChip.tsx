// Top-bar subject chip (mockup): h34, radius 12, book face, 2 book border, padding 0/8/0/12, gap 4,
// 14/800 name + chevron 16 at stroke 2.6. The sheet look comes with the subject sheet (Phase 3).
import { Pressable, View } from 'react-native';
import { border, radius, usePalette } from '../theme';
import { ChevronDownIcon } from './icons';
import { T } from './T';

export function SubjectChip({ name, onPress }: { name: string; onPress?: () => void }) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <View style={{
        height: 34, flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 12, paddingRight: 8,
        borderRadius: radius.chip, backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
      }}>
        <T v="chip" numberOfLines={1}>{name}</T>
        <ChevronDownIcon size={16} color={palette.ink} stroke={2.6} />
      </View>
    </Pressable>
  );
}
