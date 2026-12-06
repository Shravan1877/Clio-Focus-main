// T6 task sheet (Tasks mockup T6): padding 10/24/28, gap 14. Title "what are you on?" (4 down), the "just focus"
// row, then one group per goal with open tasks (gap 6: a label row, padding 0/4, gap 6, the goal's icon 16 at 2.4
// and 13/800 ink-muted; rows gap 2), then the quiet "manage tasks" (44 tall) → TS1. Rows: min 52, radius 14, padding
// 0/12/0/14, gap 10, 2 transparent border: title 16/800 (one line), dots 10, a 20 check slot. The current one: book
// face, 2 book border, 3 book edge, check 20 at 2.8. Tap a row to pick it and close; no save button.
import { useRef } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { copy } from '../../copy';
import { groupTasks, NO_TASK } from '../../core/tasks';
import type { GoalKind, TaskRow } from '../../core/types';
import { selection } from '../../services/haptics';
import { useSettings } from '../../store/settings';
import { useTimer } from '../../store/timer';
import { border, edge, radius, usePalette } from '../../theme';
import { CheckIcon, GOAL_ICONS } from '../icons';
import { QuietLink } from '../QuietLink';
import { RoundDots } from '../RoundDots';
import { Sheet } from '../Sheet';
import { T } from '../T';

export function TaskPicker({ visible, goals, onClose }: { visible: boolean; goals: GoalKind[]; onClose: () => void }) {
  const palette = usePalette();
  const router = useRouter();
  const { height } = useWindowDimensions();
  const tasks = useTimer((s) => s.tasks);
  const current = useSettings((s) => s.settings.taskId);
  const manage = useRef(false);
  const { groups } = groupTasks(tasks, goals, 0);

  const pick = async (id: number) => {
    if (id !== current) selection();
    await useTimer.getState().setTask(id);
    onClose();
  };
  const onClosed = () => {
    if (!manage.current) return;
    manage.current = false;
    router.push('/tasks');
  };

  return (
    <Sheet visible={visible} onClose={onClose} onClosed={onClosed} bottom={28} gap={14}>
      <T v="sheetTitle" style={{ marginTop: 4 }}>{copy.tasks.pickTitle}</T>
      <ScrollView style={{ maxHeight: height * 0.6 }} contentContainerStyle={{ gap: 14 }} bounces={false}>
        <Row title={copy.tasks.none} selected={current === NO_TASK} onPress={() => pick(NO_TASK)} />
        {groups.map((g) => (
          <View key={g.kind ?? 'none'} style={{ gap: 6 }}>
            {g.kind ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 }}>
                {(() => { const I = GOAL_ICONS[g.kind]; return <I size={16} color={palette.inkMuted} stroke={2.4} />; })()}
                <T v="label" color="inkMuted">{copy.goalKinds[g.kind]}</T>
              </View>
            ) : null}
            <View style={{ gap: 2 }}>
              {g.tasks.map((t) => <Row key={t.id} title={t.title} task={t} selected={t.id === current} onPress={() => pick(t.id)} />)}
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <QuietLink label={copy.tasks.manage} onPress={() => { manage.current = true; onClose(); }} />
      </View>
    </Sheet>
  );
}

function Row({ title, task, selected, onPress }: { title: string; task?: TaskRow; selected: boolean; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected }}>
      {({ pressed }) => (
        <View style={{
          minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 12,
          borderRadius: radius.tile, borderWidth: border,
          borderColor: selected ? palette.bookBorder : 'transparent',
          borderBottomWidth: selected ? edge.small : border, borderBottomColor: selected ? palette.bookEdge : 'transparent',
          backgroundColor: selected ? palette.bookFace : pressed ? palette.line : 'transparent',
        }}>
          <T v="row" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>{title}</T>
          {task ? <RoundDots done={task.roundsDone} planned={task.roundsPlanned} /> : null}
          <View style={{ width: 20, height: 20 }}>
            {selected ? <CheckIcon size={20} color={palette.ink} stroke={2.8} /> : null}
          </View>
        </View>
      )}
    </Pressable>
  );
}
