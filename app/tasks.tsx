// TS1 tasks (design/Tasks Mobile UI.dc.html, sections 1–2). A sub-page: BackHeader "tasks" + a 40 "+" button.
// Content: padding 14/20, gap 14. One card per goal with open tasks (win goal first; surface, 2 line, 4 line bottom,
// radius 18): header (padding 10/16, gap 12: icon tile, 16/800 goal, 13/800 ink-muted hours), then task rows (2 line
// top; padding 10/12/10/16, gap 12): title 16/800 / 1.25 (wraps) over the dots (10, gap 4) and, for the task on the
// timer, "on the timer" 13/800 ink-soft (gap 8; that row has the book-face fill); a 36 "start" chip (radius 12,
// surface, 2 line, padding 0/12/0/10, play 14 at 2.6 + 14/800) in a 44 box. Then "done today" (4 down, gap 6; label
// 13/800 ink-muted, padding-left 4) in a card (surface, 2 line, radius 18): rows min 52, padding 0/16, gap 12,
// 15/800 ink-muted struck through, the dots all book-edge. Tap a row to edit it; "start" puts that task on the
// timer and starts a round. Empty: Clio peeking (84 in an 84×40 window, top −6) over a speech card (surface, 2 line,
// radius 18, padding 12/16, 15/600) in the middle, "add a task" at the bottom (padding 0/24/44).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ClioStill } from '../src/clio/ClioStill';
import { TASK_OPEN_MAX } from '../src/config';
import { copy, fill } from '../src/copy';
import { now } from '../src/core/debugTime';
import { goalStatus } from '../src/core/goals';
import { groupTasks, openCount } from '../src/core/tasks';
import type { GoalKind, GoalRow, TaskRow } from '../src/core/types';
import { midnight } from '../src/db/db';
import { goalsWithHours } from '../src/db/goals';
import { addTask, deleteTask, saveTask } from '../src/db/tasks';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';
import { border, edge, pad, radius, usePalette } from '../src/theme';
import { BackHeader } from '../src/ui/BackHeader';
import { Button } from '../src/ui/Button';
import { GOAL_ICONS, PlusIcon, StartIcon } from '../src/ui/icons';
import { IconButton } from '../src/ui/IconButton';
import { IconTile } from '../src/ui/IconTile';
import { RoundDots } from '../src/ui/RoundDots';
import { Screen } from '../src/ui/Screen';
import { TaskSave, TaskSheet, TaskSheetMode } from '../src/ui/sheets/TaskSheet';
import { tasksGoalText } from '../src/ui/goalText';
import { T } from '../src/ui/T';

export default function Tasks() {
  const router = useRouter();
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const tasks = useTimer((s) => s.tasks);
  const currentId = useSettings((s) => s.settings.taskId);
  const focusMin = useSettings((s) => s.settings.focusMin);
  const [goals, setGoals] = useState<GoalRow[]>([]);
  const [hours, setHours] = useState<Record<string, number>>({});
  const [sheet, setSheet] = useState<TaskSheetMode>(null);

  const load = useCallback(async () => {
    const t = now();
    const list = await goalsWithHours(t);
    const hs: Record<string, number> = {};
    for (const x of list) hs[x.goal.kind] = x.hours;
    setGoals(list.map((x) => x.goal));
    setHours(hs);
  }, []);
  useEffect(() => { load(); }, [load, tasks]);

  const kinds = useMemo(() => goals.map((g) => g.kind), [goals]);
  const { groups, doneToday } = useMemo(() => groupTasks(tasks, kinds, midnight(now())), [tasks, kinds]);
  const full = openCount(tasks) >= TASK_OPEN_MAX;
  const empty = groups.length === 0 && doneToday.length === 0;

  const onSave = async (s: TaskSave) => {
    const t = now();
    if (s.kind === 'add') {
      if (!full) await addTask(s.fields, t, useSettings.getState().settings.deviceId);
    } else if (s.kind === 'edit') {
      await saveTask(s.task, t);
    } else {
      await deleteTask(s.id, t);
      if (currentId === s.id) await useTimer.getState().setTask(1);
    }
    await useTimer.getState().refreshTasks();
    setSheet(null);
  };

  // "start": that task on the timer and a round started (a rest is skipped; a running round just moves to it)
  const start = async (task: TaskRow) => {
    const timer = useTimer.getState();
    await timer.setTask(task.id);
    const t = now();
    const phase = useTimer.getState().t.phase;
    if (phase === 'rest' || phase === 'long_rest') await timer.skipRest(t);
    await timer.beginStart(t);   // T1 shows the countdown, then the round starts
    router.dismissTo('/');
  };

  // hours so far, the target and the deadline (deadlines, Sravan 6 Dec 2026): "12 of 50 h by 3 mar · 12 days left"
  const goalLine = (kind: GoalKind | null) => {
    const g = goals.find((x) => x.kind === kind);
    if (!g) return '';
    const h = hours[g.kind] ?? 0;
    const t = now();
    return tasksGoalText(g, h, goalStatus(g, h, t), t);
  };

  return (
    <Screen>
      <BackHeader title={copy.tasks.title} right={
        <IconButton icon={PlusIcon} label={copy.a11y.addTask} disabled={full} onPress={() => setSheet({ kind: 'add' })} />
      } />
      {empty ? (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: 20, paddingBottom: 24 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 84, height: 40, overflow: 'hidden', marginBottom: -2 }}>
                <View style={{ position: 'absolute', left: 0, top: -6 }}>
                  <ClioStill mood="neutral" width={84} decorative />
                </View>
              </View>
              <View style={{
                alignSelf: 'stretch', backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line,
                borderRadius: radius.lg, paddingVertical: 12, paddingHorizontal: 16,
              }}>
                <T v="sub" center>{copy.tasks.emptyLine}</T>
              </View>
            </View>
          </View>
          <View style={{ paddingHorizontal: 24, paddingBottom: pad.ctaBottom }}>
            <Button label={copy.tasks.add} onPress={() => setSheet({ kind: 'add' })} />
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ paddingTop: 14, paddingHorizontal: pad.screen, paddingBottom: 24 + insets.bottom, gap: 14 }}>
          {groups.map((g) => (
            <View key={g.kind ?? 'none'} style={{
              backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line,
              borderBottomWidth: edge.button, borderRadius: radius.lg, overflow: 'hidden',
            }}>
              {g.kind ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16 }}>
                  <IconTile icon={GOAL_ICONS[g.kind]} />
                  <T v="row" style={{ flex: 1, minWidth: 0 }}>{copy.goalKinds[g.kind]}</T>
                  {/* with a deadline the line is longer: it may wrap to two lines, right-aligned, and leaves the goal's
                      name at least 42 % of the row (deadlines, Sravan 6 Dec 2026) */}
                  <T v="label" color="inkMuted" style={{ flexShrink: 1, maxWidth: '58%', textAlign: 'right' }}>{goalLine(g.kind)}</T>
                </View>
              ) : null}
              {g.tasks.map((task, i) => (
                <TaskRowView key={task.id} task={task} current={task.id === currentId} divider={!!g.kind || i > 0}
                  onEdit={() => setSheet({ kind: 'edit', task })} onStart={() => start(task)} />
              ))}
            </View>
          ))}
          {doneToday.length ? (
            <View style={{ gap: 6, marginTop: 4 }}>
              <T v="label" color="inkMuted" style={{ paddingLeft: 4 }}>{copy.tasks.doneToday}</T>
              <View style={{ backgroundColor: palette.surface, borderWidth: border, borderColor: palette.line, borderRadius: radius.lg, overflow: 'hidden' }}>
                {doneToday.map((task, i) => (
                  <Pressable key={task.id} onPress={() => setSheet({ kind: 'edit', task })} accessibilityRole="button"
                    accessibilityLabel={fill(copy.a11y.editTask, { name: task.title })}>
                    {({ pressed }) => (
                      <View style={{
                        minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16,
                        borderTopWidth: i > 0 ? border : 0, borderTopColor: palette.line,
                        backgroundColor: pressed ? palette.line : 'transparent',
                      }}>
                        <T v="link" color="inkMuted" style={{ flex: 1, minWidth: 0, textDecorationLine: 'line-through' }}>{task.title}</T>
                        <RoundDots done={task.roundsDone} planned={task.roundsPlanned} tone="done" />
                      </View>
                    )}
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </ScrollView>
      )}
      <TaskSheet mode={sheet} goals={kinds} focusMin={focusMin} onClose={() => setSheet(null)} onSave={onSave} />
    </Screen>
  );
}

function TaskRowView({ task, current, divider, onEdit, onStart }: {
  task: TaskRow; current: boolean; divider: boolean; onEdit: () => void; onStart: () => void;
}) {
  const palette = usePalette();
  const hasDots = task.roundsPlanned !== null;
  return (
    <Pressable onPress={onEdit} accessibilityRole="button" accessibilityLabel={fill(copy.a11y.editTask, { name: task.title })}>
      {({ pressed }) => (
        <View style={{
          flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingLeft: 16, paddingRight: 12,
          borderTopWidth: divider ? border : 0, borderTopColor: palette.line,
          backgroundColor: pressed ? palette.line : current ? palette.bookFace : 'transparent',
        }}>
          <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
            <T v="row" style={{ lineHeight: 20 }}>{task.title}</T>
            {hasDots || current ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <RoundDots done={task.roundsDone} planned={task.roundsPlanned} />
                {current ? <T v="label" color="inkSoft">{copy.tasks.onTimer}</T> : null}
              </View>
            ) : null}
          </View>
          <View style={{ height: 44, justifyContent: 'center' }}>
            <Pressable onPress={onStart} hitSlop={4} accessibilityRole="button"
              accessibilityLabel={fill(copy.a11y.startTask, { name: task.title })}>
              {({ pressed: p }) => (
                <View style={{
                  height: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 10, paddingRight: 12,
                  borderRadius: radius.chip, borderWidth: border, borderColor: palette.line, backgroundColor: palette.surface,
                  transform: [{ scale: p ? 0.94 : 1 }],
                }}>
                  <StartIcon size={14} color={palette.ink} stroke={2.6} />
                  <T v="chip">{copy.tasks.start}</T>
                </View>
              )}
            </Pressable>
          </View>
        </View>
      )}
    </Pressable>
  );
}
