// Sub-page header (DESIGN §10, mockup S1/G1/P1): h64, padding 0/20, gap 10, 2 line bottom border;
// back chevron 22 at stroke 2.4 (44 hit) + header title.
import { Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { copy } from '../copy';
import { border, pad, usePalette } from '../theme';
import { ChevronLeftIcon } from './icons';
import { T } from './T';

export function BackHeader({ title, onBack, onTitleLongPress }: {
  title: string; onBack?: () => void; onTitleLongPress?: () => void;
}) {
  const palette = usePalette();
  const router = useRouter();
  return (
    <View style={{
      height: 64, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: pad.screen,
      borderBottomWidth: border, borderBottomColor: palette.line,
    }}>
      <Pressable onPress={onBack ?? (() => router.back())} hitSlop={11} accessibilityRole="button"
        accessibilityLabel={copy.common.back}>
        <ChevronLeftIcon size={22} color={palette.ink} stroke={2.4} />
      </Pressable>
      <Pressable onLongPress={onTitleLongPress} disabled={!onTitleLongPress}>
        <T v="header">{title}</T>
      </Pressable>
    </View>
  );
}
