// Task chip, two looks.
// Top bar (Tasks mockup T1a–c): h34, radius 12, book face, 2 book border, padding 0/8/0/12, gap 6: the title 14/800
// (truncates), the task's dots (8, gap 3; never truncate), chevron 16 at stroke 2.6. 44 tap area.
// Sheet chips (the task sheet's goal chips):
// Sheet (T6, DESIGN §10.12): h44, radius 12, padding 0/14, 15/800. Default book face / 2 book border / 3 book edge;
// selected teal-500 / 2 teal-700 / 3 teal-700 with a check 16 (stroke 3, gap 6), on-accent; new: transparent,
// 2 dashed line-strong, ink-soft.
import { Pressable, View } from 'react-native';
import { copy, fill } from '../copy';
import { border, edge, radius, usePalette } from '../theme';
import { CheckIcon, ChevronDownIcon, type IconComponent } from './icons';
import { RoundDots } from './RoundDots';
import { T } from './T';

export function TaskChip({ name, done = 0, planned = null, onPress }: {
  name: string; done?: number; planned?: number | null; onPress?: () => void;
}) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} hitSlop={{ top: 5, bottom: 5 }} style={{ flexShrink: 1, minWidth: 0 }}
      accessibilityRole="button" accessibilityLabel={fill(copy.a11y.task, { name })}>
      <View style={{
        height: 34, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 8,
        borderRadius: radius.chip, backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
      }}>
        <T v="chip" numberOfLines={1} style={{ flexShrink: 1, minWidth: 0 }}>{name}</T>
        <RoundDots done={done} planned={planned} size={8} />
        <ChevronDownIcon size={16} color={palette.ink} stroke={2.6} />
      </View>
    </Pressable>
  );
}

export function SheetChip({ name, kind = 'default', onPress, onLongPress, icon: I }: {
  name: string; kind?: 'default' | 'selected' | 'new'; onPress: () => void; onLongPress?: () => void;
  icon?: IconComponent;  // task sheet goal chips: the goal's icon (16, stroke 2.4) when not selected
}) {
  const palette = usePalette();
  const selected = kind === 'selected';
  const isNew = kind === 'new';
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} accessibilityRole="button"
      accessibilityState={{ selected }}>
      {({ pressed }) => (
        <View style={{
          height: 44, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: radius.chip,
          borderWidth: border, borderStyle: isNew ? 'dashed' : 'solid',
          borderColor: isNew ? palette.lineStrong : selected ? palette.teal700 : palette.bookBorder,
          backgroundColor: isNew ? 'transparent' : selected ? palette.teal500 : palette.bookFace,
          // edge collapse on press (DESIGN §12.7)
          borderBottomWidth: isNew ? border : pressed ? border : edge.small,
          borderBottomColor: isNew ? palette.lineStrong : selected ? palette.teal700 : palette.bookEdge,
          transform: [{ translateY: !isNew && pressed ? edge.small - border : 0 }],
        }}>
          {selected ? <CheckIcon size={16} color={palette.onAccent} stroke={3} />
            : I ? <I size={16} color={palette.ink} stroke={2.4} /> : null}
          <T v="link" color={isNew ? 'inkSoft' : selected ? 'onAccent' : 'ink'} numberOfLines={1}>{name}</T>
        </View>
      )}
    </Pressable>
  );
}
