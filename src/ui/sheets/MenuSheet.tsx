// T7 menu sheet (mockup; tasks row between goals and settings, Tasks mockup T7): padding 10/24/40, handle then 12; rows h68, gap 14: icon tile + row label + chevron 20
// icon-muted, 2 line dividers between rows. stats / goals / settings (teal tiles) open their page after the sheet
// has closed (DESIGN §12.7); talk to clio (orange tile) opens CLIONA_URL. wardrobe (not in the mockup, PHASES 8.4)
// sits under settings in the same row style and opens the kit's wardrobe page.
import { useRef } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { CLIONA_URL } from '../../config';
import { copy } from '../../copy';
import { border, usePalette } from '../../theme';
import { ChevronRightIcon, HangerIcon, IconComponent, MessageIcon, SlidersIcon, StatsIcon, TargetIcon, TasksIcon } from '../icons';
import { IconTile } from '../IconTile';
import { Sheet } from '../Sheet';
import { T } from '../T';

type Page = '/stats' | '/goals' | '/tasks' | '/settings' | '/wardrobe';

export function MenuSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const router = useRouter();
  const next = useRef<Page | null>(null);
  const open = (page: Page) => { next.current = page; onClose(); };
  const onClosed = () => {
    const page = next.current;
    next.current = null;
    if (page) router.push(page);
  };
  const rows: { label: string; icon: IconComponent; tone?: 'orange'; onPress: () => void }[] = [
    { label: copy.menu.stats, icon: StatsIcon, onPress: () => open('/stats') },
    { label: copy.menu.goals, icon: TargetIcon, onPress: () => open('/goals') },
    { label: copy.menu.tasks, icon: TasksIcon, onPress: () => open('/tasks') },  // Tasks mockup T7
    { label: copy.menu.settings, icon: SlidersIcon, onPress: () => open('/settings') },
    { label: copy.menu.wardrobe, icon: HangerIcon, onPress: () => open('/wardrobe') },
    { label: copy.menu.clio, icon: MessageIcon, tone: 'orange', onPress: () => { onClose(); Linking.openURL(CLIONA_URL); } },
  ];
  return (
    <Sheet visible={visible} onClose={onClose} onClosed={onClosed} bottom={40} gap={0} handleGap={12}>
      {rows.map((r, i) => <Row key={r.label} {...r} divider={i > 0} />)}
    </Sheet>
  );
}

function Row({ label, icon, tone, onPress, divider }: {
  label: string; icon: IconComponent; tone?: 'orange'; onPress: () => void; divider: boolean;
}) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" unstable_pressDelay={0}>
      {({ pressed }) => (
        <View style={{
          height: 68, flexDirection: 'row', alignItems: 'center', gap: 14,
          borderTopWidth: divider ? border : 0, borderTopColor: palette.line,
          backgroundColor: pressed ? palette.line : 'transparent', // row flash (DESIGN §12.7)
        }}>
          <IconTile icon={icon} tone={tone} />
          <T v="row" style={{ flex: 1 }}>{label}</T>
          <ChevronRightIcon size={20} color={palette.iconMuted} stroke={2.4} />
        </View>
      )}
    </Pressable>
  );
}
