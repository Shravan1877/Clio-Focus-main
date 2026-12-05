// Settings value row (DESIGN §10.19, CLAUDE.md 6): label, value inkSoft, chevron. Tap opens the pull-down list of
// options as a Sheet: the row's label as the title, one h50 row per option (`link`), the current one checked
// (Check 18, teal500), 2 line dividers. Picking closes the sheet.
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { selection } from '../services/haptics';
import { border, usePalette } from '../theme';
import { CheckIcon } from './icons';
import { SettingsRow } from './SettingsGroup';
import { Sheet } from './Sheet';
import { T } from './T';

export function SelectRow<K extends string | number>({ label, options, value, onChange, first }: {
  label: string;
  options: { key: K; label: string }[];
  value: K;
  onChange: (k: K) => void;
  first?: boolean;
}) {
  const palette = usePalette();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.key === value)?.label ?? '';
  return (
    <>
      <SettingsRow label={label} value={current} onPress={() => setOpen(true)} first={first} />
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <View style={{ gap: 6, marginTop: 4 }}>
          <T v="sheetTitle">{label}</T>
          <View>
            {options.map((o, i) => {
              const on = o.key === value;
              return (
                <Pressable key={String(o.key)} accessibilityRole="radio" accessibilityState={{ selected: on }}
                  onPress={() => { if (!on) { selection(); onChange(o.key); } setOpen(false); }}
                  style={({ pressed }) => ({
                    height: 50, flexDirection: 'row', alignItems: 'center', gap: 6,
                    borderTopWidth: i === 0 ? 0 : border, borderTopColor: palette.line,
                    backgroundColor: pressed ? palette.line : undefined,
                  })}>
                  <T v="link" style={{ flex: 1 }}>{o.label}</T>
                  {on ? <CheckIcon size={18} color={palette.teal500} stroke={2.6} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Sheet>
    </>
  );
}
