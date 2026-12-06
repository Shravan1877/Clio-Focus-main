// The four timer length rows (focus length, rest, long rest, long rest after): P1's timer group and T1's timer sheet
// show the same rows with the same options, and both write to the settings store (Sravan, 6 Dec 2026).
import { FOCUS_OPTIONS, LONG_AFTER_OPTIONS, LONG_REST_OPTIONS, REST_OPTIONS } from '../config';
import { copy, fill } from '../copy';
import type { Settings } from '../core/types';
import { useSettings } from '../store/settings';
import { SelectRow } from './SelectRow';

const s = copy.settings;
export const opts = (list: number[], fmt: string) => list.map((v) => ({ key: v, label: fill(fmt, { v }) }));

export function TimerRows() {
  const settings = useSettings((st) => st.settings);
  const update = useSettings((st) => st.update);
  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => { update(k, v); };
  return (
    <>
      <SelectRow first label={s.focusLen} options={opts(FOCUS_OPTIONS, s.minFmt)} value={settings.focusMin} onChange={set('focusMin')} />
      <SelectRow label={s.rest} options={opts(REST_OPTIONS, s.minFmt)} value={settings.restMin} onChange={set('restMin')} />
      <SelectRow label={s.longRest} options={opts(LONG_REST_OPTIONS, s.minFmt)} value={settings.longRestMin} onChange={set('longRestMin')} />
      <SelectRow label={s.longAfter} options={opts(LONG_AFTER_OPTIONS, s.roundsFmt)} value={settings.roundsBeforeLong}
        onChange={set('roundsBeforeLong')} />
    </>
  );
}
