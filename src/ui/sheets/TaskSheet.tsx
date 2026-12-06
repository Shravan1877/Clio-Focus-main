// Task sheet, add and edit (Tasks mockup TS1-add / TS1-edit). The sheet (padding 10/24/44, edit 10/24/30; gap 18)
// rides above the keyboard and scrolls. Title (sheetTitle, 4 down), then three groups (gap 6: a 13/800 ink-muted
// label row, padding 0/4, a right-hand note): title field (h60, radius 18, surface, 2 line, padding 0/20, gap 12;
// 20/800 text + "15/40" 13/800 tabular), goal chips (wrap, gap 10; hidden with one goal), rounds stepper (h60,
// padding 0/8, gap 8; 40 buttons radius 14; centre: 14 dots gap 6, then 20/800 number + 15/600 unit, gap 12).
// Then save (disabled until there's a title) and, when editing, the quiet "delete" (44 tall). Each + pops in a dot.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { TASK_ROUNDS_MAX, TASK_TITLE_MAX } from '../../config';
import { copy, fill } from '../../copy';
import { applyEdit, newTask, plannedRange, titleOk } from '../../core/tasks';
import type { GoalKind, TaskRow } from '../../core/types';
import { selection } from '../../services/haptics';
import { border, radius, type, usePalette } from '../../theme';
import { Button } from '../Button';
import { GOAL_ICONS, MinusIcon, PlusIcon } from '../icons';
import { QuietLink } from '../QuietLink';
import { RoundDots } from '../RoundDots';
import { Sheet } from '../Sheet';
import { SheetSubjectChip } from '../SubjectChip';
import { T } from '../T';

export type TaskSheetMode = { kind: 'add' } | { kind: 'edit'; task: TaskRow } | null;
export type TaskSave =
  | { kind: 'add'; fields: { title: string; goalKind: GoalKind | null; roundsPlanned: number } }
  | { kind: 'edit'; task: TaskRow }
  | { kind: 'delete'; id: number };

export function TaskSheet({ mode, goals, focusMin, onClose, onSave }: {
  mode: TaskSheetMode; goals: GoalKind[]; focusMin: number; onClose: () => void; onSave: (s: TaskSave) => void;
}) {
  const palette = usePalette();
  const [shown, setShown] = useState<Exclude<TaskSheetMode, null>>({ kind: 'add' }); // kept while closing
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState<GoalKind | null>(null);
  const [rounds, setRounds] = useState(1);
  const [touched, setTouched] = useState(false);   // a task with no round count keeps none unless the stepper is used

  useEffect(() => {
    if (!mode) return;
    setShown(mode);
    setTouched(false);
    if (mode.kind === 'add') { setTitle(''); setGoal(goals[0] ?? null); setRounds(1); return; }
    const t = mode.task;
    setTitle(t.title);
    setGoal(t.goalKind !== null && goals.includes(t.goalKind) ? t.goalKind : goals[0] ?? null);
    const r = plannedRange(t);
    setRounds(t.roundsPlanned ?? r?.min ?? 1);
  }, [mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const editing = shown.kind === 'edit' ? shown.task : null;
  const range = editing ? plannedRange(editing) : { min: 1, max: TASK_ROUNDS_MAX };
  const done = editing?.roundsDone ?? 0;
  const save = () => {
    if (!editing) {
      const fields = newTask(title, goal, rounds);
      if (fields) onSave({ kind: 'add', fields });
      return;
    }
    const keepCount = editing.roundsPlanned === null && !touched;
    const task = applyEdit(editing, { title, goalKind: goal, roundsPlanned: keepCount ? undefined : rounds });
    if (task) onSave({ kind: 'edit', task });
  };
  const bump = (d: 1 | -1) => {
    if (!range) return;
    const next = Math.max(range.min, Math.min(range.max, rounds + d));
    if (next === rounds) return;
    selection();
    setTouched(true);
    setRounds(next);
  };
  const [ff, fs] = type.value;

  return (
    <Sheet visible={!!mode} onClose={onClose} keyboard bottom={editing ? 30 : 44}>
      <ScrollView keyboardShouldPersistTaps="handled" bounces={false} contentContainerStyle={{ gap: 18 }}>
        <T v="sheetTitle" style={{ marginTop: 4 }}>{editing ? copy.tasks.editTitle : copy.tasks.newTitle}</T>

        <Group label={copy.tasks.fieldTitle}>
          <View style={{
            height: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20,
            borderRadius: radius.lg, borderWidth: border, borderColor: palette.line, backgroundColor: palette.surface,
          }}>
            <TextInput
              autoFocus={!editing}
              value={title}
              onChangeText={setTitle}
              maxLength={TASK_TITLE_MAX}
              placeholder={copy.tasks.placeholder}
              placeholderTextColor={palette.inkMuted}
              returnKeyType="done"
              autoCapitalize="none"
              accessibilityLabel={copy.tasks.fieldTitle}
              style={{ flex: 1, minWidth: 0, fontFamily: ff, fontSize: fs, color: palette.ink, padding: 0 }}
            />
            <T v="label" color="inkMuted" style={{ fontVariant: ['tabular-nums'] }}>
              {fill(copy.tasks.titleCount, { n: title.length, max: TASK_TITLE_MAX })}
            </T>
          </View>
        </Group>

        {goals.length > 1 ? (
          <Group label={copy.tasks.fieldGoal}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {goals.map((k) => (
                <SheetSubjectChip key={k} name={copy.goalKinds[k]} icon={GOAL_ICONS[k]}
                  kind={goal === k ? 'selected' : 'default'} onPress={() => { if (goal !== k) selection(); setGoal(k); }} />
              ))}
            </View>
          </Group>
        ) : null}

        {range ? (
          <Group label={copy.tasks.fieldRounds} note={editing
            ? fill(copy.tasks.doneToGo, { done, min: Math.max(0, rounds - done) * focusMin })
            : fill(copy.tasks.focusFor, { min: rounds * focusMin })}>
            <View accessibilityRole="adjustable" accessibilityValue={{ text: `${rounds} ${copy.tasks.roundsMany}` }}
              accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={(e) => bump(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
              style={{
                height: 60, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8,
                borderRadius: radius.lg, borderWidth: border, borderColor: palette.line, backgroundColor: palette.surface,
              }}>
              <StepButton icon="minus" disabled={rounds <= range.min} onPress={() => bump(-1)} />
              <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                <RoundDots done={Math.min(done, rounds)} planned={rounds} size={14} popIn={touched} />
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <T v="value" style={{ fontVariant: ['tabular-nums'] }}>{rounds}</T>
                  <T v="sub" color="inkSoft">{rounds === 1 ? copy.tasks.roundsOne : copy.tasks.roundsMany}</T>
                </View>
              </View>
              <StepButton icon="plus" disabled={rounds >= range.max} onPress={() => bump(1)} />
            </View>
          </Group>
        ) : null}

        <View style={{ gap: 4, marginTop: 4 }}>
          <Button label={copy.tasks.save} onPress={save} disabled={!titleOk(title)} />
          {editing ? (
            <View style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
              <QuietLink label={copy.tasks.delete} onPress={() => onSave({ kind: 'delete', id: editing.id })} />
            </View>
          ) : null}
        </View>
      </ScrollView>
    </Sheet>
  );
}

function Group({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 4 }}>
        <T v="label" color="inkMuted">{label}</T>
        {note ? <T v="label" color="inkMuted">{note}</T> : null}
      </View>
      {children}
    </View>
  );
}

// 40×40, radius 14, surface, 2 line; icon 18 at stroke 2.4, line-strong when it can't go further (mockup TS1-edit)
function StepButton({ icon, disabled, onPress }: { icon: 'minus' | 'plus'; disabled: boolean; onPress: () => void }) {
  const palette = usePalette();
  const I = icon === 'minus' ? MinusIcon : PlusIcon;
  return (
    <Pressable onPress={onPress} disabled={disabled} hitSlop={2} accessibilityRole="button"
      accessibilityLabel={icon === 'minus' ? copy.a11y.less1 : copy.a11y.more1} accessibilityState={{ disabled }}>
      {({ pressed }) => (
        <View style={{
          width: 40, height: 40, borderRadius: radius.tile, borderWidth: border, borderColor: palette.line,
          backgroundColor: palette.surface, alignItems: 'center', justifyContent: 'center',
          transform: [{ scale: pressed ? 0.94 : 1 }],
        }}>
          <I size={18} color={disabled ? palette.lineStrong : palette.ink} stroke={2.4} />
        </View>
      )}
    </Pressable>
  );
}
