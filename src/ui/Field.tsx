// Date field (DESIGN §10.16, mockup O3): surface, 2 line, radius 18, h60, padding 0/20, gap 12. Leading calendar 20
// (stroke 2.2, iconMuted), value `value` ink, trailing `label` inkMuted. Tap opens the Android date picker;
// the border is teal-500 while it is open.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { localDay } from '../core/format';
import { border, light, radius, usePalette } from '../theme';
import { CalendarIcon } from './icons';
import { T } from './T';

type Props = {
  date: string;              // YYYY-MM-DD
  display: string;           // "12 dec"
  label: string;             // trailing label
  minDate?: string;          // YYYY-MM-DD
  onChange: (date: string) => void;
  onTeal?: boolean;
};

const toDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export function Field({ date, display, label, minDate, onChange, onTeal }: Props) {
  const themed = usePalette();
  const palette = onTeal ? light : themed;
  const [open, setOpen] = useState(false);

  const pick = () => {
    setOpen(true);
    DateTimePickerAndroid.open({
      value: toDate(date),
      mode: 'date',
      minimumDate: minDate ? toDate(minDate) : undefined,
      onChange: (e, d) => {
        setOpen(false);
        if (e.type === 'set' && d) onChange(localDay(d.getTime()));
      },
    });
  };

  return (
    <Pressable onPress={pick} accessibilityRole="button" accessibilityLabel={`${label}, ${display}`}>
      <View style={{
        height: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20,
        borderRadius: radius.lg, borderWidth: border, borderColor: open ? palette.teal500 : palette.line,
        backgroundColor: palette.surface,
      }}>
        <CalendarIcon size={20} color={palette.iconMuted} stroke={2.2} />
        <T v="value" fixed={onTeal}>{display}</T>
        <View style={{ flex: 1 }} />
        <T v="label" color="inkMuted" fixed={onTeal}>{label}</T>
      </View>
    </Pressable>
  );
}
