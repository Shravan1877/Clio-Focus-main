// h56, padding 0/20, three columns (mockup grid: 1fr minmax(0,auto) 1fr, column gap 8). Left: menu IconButton.
// Centre: task chip. Right: today chip (8 teal dot + "{dur} today"; at zero "nothing yet today" with a line-strong
// dot). A long chip grows toward the menu button and stays 8 clear of the today chip (Tasks mockup T1c): each side
// column is at least as wide as its own content. Below 375 wide the today chip drops "today" (Tasks mockup, 360).
// AppTopBar wires the menu button (T7), the task chip (T6) and the today chip (/stats).
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { copy, fill } from '../copy';
import { dur } from '../core/format';
import { pad } from '../theme';
import { IconButton } from './IconButton';
import { MenuIcon } from './icons';
import { InfoChip } from './InfoChip';
import { TaskChip } from './TaskChip';

const NARROW = 375;
const MENU_W = 40;

export function TopBar({ task, done, planned, todayS, onMenu, onTask, onToday }: {
  task: string; done: number; planned: number | null; todayS: number;
  onMenu?: () => void; onTask?: () => void; onToday?: () => void;
}) {
  const { width } = useWindowDimensions();
  const [todayW, setTodayW] = useState(0);
  const zero = todayS < 60;
  const text = zero ? copy.timer.todayZero : width < NARROW ? dur(todayS) : fill(copy.timer.today, { dur: dur(todayS) });
  return (
    <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: pad.screen }}>
      <View style={{ flex: 1, minWidth: MENU_W, alignItems: 'flex-start' }}>
        <IconButton icon={MenuIcon} label={copy.a11y.menu} onPress={onMenu} />
      </View>
      <TaskChip name={task} done={done} planned={planned} onPress={onTask} />
      <View style={{ flex: 1, minWidth: todayW, alignItems: 'flex-end' }}>
        <View onLayout={(e) => setTodayW(e.nativeEvent.layout.width)}>
          <InfoChip dot={zero ? 'lineStrong' : 'teal500'} text={text} onPress={onToday} />
        </View>
      </View>
    </View>
  );
}
