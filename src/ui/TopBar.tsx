// h56, padding 0/20, three columns (1fr auto 1fr). Left: menu IconButton. Centre: subject chip.
// Right: today chip (8 teal dot + "{dur} today"; at zero "nothing yet today" with a line-strong dot).
// PHASE 3: the menu button and subject chip open their sheets; the today chip opens /stats.
import { View } from 'react-native';
import { copy, fill } from '../copy';
import { dur } from '../core/format';
import { pad } from '../theme';
import { IconButton } from './IconButton';
import { MenuIcon } from './icons';
import { InfoChip } from './InfoChip';
import { SubjectChip } from './SubjectChip';

export function TopBar({ subject, todayS, onMenu, onSubject, onToday }: {
  subject: string; todayS: number; onMenu?: () => void; onSubject?: () => void; onToday?: () => void;
}) {
  const zero = todayS < 60;
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: pad.screen }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        <IconButton icon={MenuIcon} label={copy.a11y.menu} onPress={onMenu} />
      </View>
      <SubjectChip name={subject} onPress={onSubject} />
      <View style={{ flex: 1, alignItems: 'flex-end' }}>
        <InfoChip
          dot={zero ? 'lineStrong' : 'teal500'}
          text={zero ? copy.timer.todayZero : fill(copy.timer.today, { dur: dur(todayS) })}
          onPress={onToday}
        />
      </View>
    </View>
  );
}
