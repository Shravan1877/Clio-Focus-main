// T6 subject sheet (mockup T6, DESIGN §10.12): title (4 down), wrapping sheet chips (gap 10), then the primary
// "use {name}" (8 down). "+ new subject" turns into a text-field chip (max 20); return adds it (max 12 subjects).
// Long press a chip: rename / delete (a system dialog; delete archives, "general" can't be deleted).
import { useEffect, useState } from 'react';
import { Alert, TextInput, View } from 'react-native';
import { TASK_OPEN_MAX as SUBJECT_MAX, TASK_TITLE_MAX as SUBJECT_NAME_MAX } from '../../config';
import { copy, fill } from '../../copy';
import { now } from '../../core/debugTime';
import { addTask, deleteTask, getTask, saveTask } from '../../db/tasks';
import { selection } from '../../services/haptics';
import { useSettings } from '../../store/settings';
import { useTimer } from '../../store/timer';
import { border, edge, radius, type, usePalette } from '../../theme';
import { Button } from '../Button';
import { Sheet } from '../Sheet';
import { SheetSubjectChip } from '../SubjectChip';
import { T } from '../T';

type Editing = { id: number | 'new'; text: string } | null;

export function SubjectSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const tasks = useTimer((s) => s.tasks);
  const subjects = [{ id: 1, name: copy.tasks.none }, ...tasks.filter((x) => x.doneAt === null && !x.archived).map((x) => ({ id: x.id, name: x.title }))];
  const current = useSettings((s) => s.settings.taskId);
  const [selected, setSelected] = useState(current);
  const [editing, setEditing] = useState<Editing>(null);

  useEffect(() => {
    if (!visible) return;
    setSelected(current);
    setEditing(null);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (id: number) => {
    if (id !== selected) selection();
    setSelected(id);
  };

  const submit = async () => {
    const e = editing;
    if (!e) return;
    setEditing(null);
    const name = e.text.trim().slice(0, SUBJECT_NAME_MAX);
    if (!name) return;
    const same = subjects.find((s) => s.name.toLowerCase() === name.toLowerCase());
    if (e.id === 'new') {
      if (same) { pick(same.id); return; }
      if (subjects.length >= SUBJECT_MAX) return;
      const id = await addTask({ title: name, goalKind: null, roundsPlanned: null }, now(), useSettings.getState().settings.deviceId);
      await useTimer.getState().refreshTasks();
      pick(id);
    } else {
      if (same && same.id !== e.id) return;
      const row = await getTask(e.id);
      if (row) await saveTask({ ...row, title: name }, now());
      await useTimer.getState().refreshTasks();
    }
  };

  const remove = async (id: number) => {
    await deleteTask(id, now());
    await useTimer.getState().refreshTasks();
    if (selected === id) setSelected(1);
    if (current === id) await useTimer.getState().setTask(1);
  };

  const menu = (id: number, name: string) => {
    const buttons: Parameters<typeof Alert.alert>[2] = [
      { text: copy.settings.cancel, style: 'cancel' },
      { text: copy.tasks.editTitle, onPress: () => setEditing({ id, text: name }) },
    ];
    if (id !== 1) buttons.push({ text: copy.tasks.delete, style: 'destructive', onPress: () => { remove(id); } });
    Alert.alert(name, undefined, buttons, { cancelable: true });
  };

  const use = async () => {
    await useTimer.getState().setTask(selected);
    onClose();
  };

  const selectedName = subjects.find((s) => s.id === selected)?.name ?? subjects[0]?.name ?? '';

  return (
    <Sheet visible={visible} onClose={onClose}>
      <T v="sheetTitle" style={{ marginTop: 4 }}>{copy.tasks.pickTitle}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {subjects.map((s) => editing && editing.id === s.id ? (
          <NameField key={s.id} value={editing.text} onChange={(text) => setEditing({ id: s.id, text })}
            onSubmit={submit} onCancel={() => setEditing(null)} />
        ) : (
          <SheetSubjectChip key={s.id} name={s.name} kind={s.id === selected ? 'selected' : 'default'}
            onPress={() => pick(s.id)} onLongPress={() => menu(s.id, s.name)} />
        ))}
        {editing?.id === 'new' ? (
          <NameField value={editing.text} onChange={(text) => setEditing({ id: 'new', text })}
            onSubmit={submit} onCancel={() => setEditing(null)} />
        ) : subjects.length < SUBJECT_MAX ? (
          <SheetSubjectChip name={copy.tasks.add} kind="new" onPress={() => setEditing({ id: 'new', text: '' })} />
        ) : null}
      </View>
      <View style={{ marginTop: 8 }}>
        <Button label={fill('{name}', { name: selectedName })} onPress={use} />
      </View>
    </Sheet>
  );
}

// The text-field chip: the default chip look with an input inside (DESIGN §10.12).
function NameField({ value, onChange, onSubmit, onCancel }: {
  value: string; onChange: (t: string) => void; onSubmit: () => void; onCancel: () => void;
}) {
  const palette = usePalette();
  const [fontFamily, fontSize] = type.link;
  return (
    <View style={{
      height: 44, minWidth: 140, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.chip,
      backgroundColor: palette.bookFace, borderWidth: border, borderColor: palette.bookBorder,
      borderBottomWidth: edge.small, borderBottomColor: palette.bookEdge,
    }}>
      <TextInput
        autoFocus
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        onBlur={onCancel}
        maxLength={SUBJECT_NAME_MAX}
        placeholder={copy.tasks.placeholder}
        placeholderTextColor={palette.inkMuted}
        returnKeyType="done"
        autoCapitalize="none"
        style={{ fontFamily, fontSize, color: palette.ink, padding: 0 }}
      />
    </View>
  );
}
