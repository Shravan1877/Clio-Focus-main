// P1 settings (CLAUDE.md 17, DESIGN §11.2 P1, mockup P1). BackHeader → ScrollView (padding 14/20, gap 14).
// Groups: timer (with the daily goal, Phase 7) · clio · screen · your data · about. Changes apply to the next phase (the settings store; a focus
// length change while idle also resets the ready screen's digits). The notifications row shows only while
// notifications are off and opens the app's Android settings; it is re-checked on focus and on return to the app.
import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking, ScrollView } from 'react-native';
import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { CLIONA_URL, DAILY_GOAL_OPTIONS, FOCUS_OPTIONS, GRACE_OPTIONS, LONG_AFTER_OPTIONS, LONG_REST_OPTIONS, REST_OPTIONS } from '../src/config';
import { copy, fill } from '../src/copy';
import type { Settings } from '../src/core/types';
import { exportAll, importAll, readImportFile } from '../src/db/backup';
import type { BackupRows } from '../src/core/backup';
import { notificationsGranted } from '../src/services/notifications';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';
import { pad } from '../src/theme';
import { BackHeader } from '../src/ui/BackHeader';
import { Screen } from '../src/ui/Screen';
import { Segmented } from '../src/ui/Segmented';
import { SelectRow } from '../src/ui/SelectRow';
import { SettingsGroup, SettingsRow } from '../src/ui/SettingsGroup';
import { ReplaceSheet } from '../src/ui/sheets/ReplaceSheet';
import { T } from '../src/ui/T';
import { Toggle } from '../src/ui/Toggle';

const s = copy.settings;
const opts = (list: number[], fmt: string) => list.map((v) => ({ key: v, label: fill(fmt, { v }) }));

export default function SettingsPage() {
  const settings = useSettings((st) => st.settings);
  const update = useSettings((st) => st.update);
  const notifGranted = useTimer((st) => st.notifGranted);
  const [pending, setPending] = useState<BackupRows | null>(null);  // a checked import file waiting for "replace"
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => { update(k, v); };

  const checkNotif = useCallback(() => {
    notificationsGranted().then((g) => useTimer.setState({ notifGranted: g }));
  }, []);
  useFocusEffect(checkNotif);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') checkNotif(); });
    return () => sub.remove();
  }, [checkNotif]);

  const onExport = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    await exportAll();
    setBusy(false);
  };

  const onImport = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    const r = await readImportFile();
    setBusy(false);
    if (!r) return;
    if ('error' in r) setError(r.error);
    else setPending(r.data);
  };

  const onReplace = async () => {
    if (!pending || busy) return;
    setBusy(true);
    const err = await importAll(pending);
    setBusy(false);
    setPending(null);
    if (err) setError(err);
  };

  return (
    <Screen>
      <BackHeader title={s.title} />
      <ScrollView contentContainerStyle={{ paddingTop: 14, paddingHorizontal: pad.screen, paddingBottom: pad.ctaBottom, gap: 14 }}>
        <SettingsGroup label={s.timer}>
          <SelectRow first label={s.focusLen} options={opts(FOCUS_OPTIONS, s.minFmt)} value={settings.focusMin} onChange={set('focusMin')} />
          <SelectRow label={s.rest} options={opts(REST_OPTIONS, s.minFmt)} value={settings.restMin} onChange={set('restMin')} />
          <SelectRow label={s.longRest} options={opts(LONG_REST_OPTIONS, s.minFmt)} value={settings.longRestMin} onChange={set('longRestMin')} />
          <SelectRow label={s.longAfter} options={opts(LONG_AFTER_OPTIONS, s.roundsFmt)} value={settings.roundsBeforeLong}
            onChange={set('roundsBeforeLong')} />
          <SelectRow label={s.dailyGoal} options={opts(DAILY_GOAL_OPTIONS, s.minFmt)} value={settings.dailyGoalMin}
            onChange={set('dailyGoalMin')} />
        </SettingsGroup>

        <SettingsGroup label={s.clio}>
          <SettingsRow first label={s.language} control={
            <Segmented inline options={[{ key: 'clean', label: s.clean }, { key: 'spicy', label: s.spicy }]}
              value={settings.language} onChange={set('language')} textV="label" />
          } />
          <SelectRow label={s.grace} options={opts(GRACE_OPTIONS, s.secFmt)} value={settings.graceS} onChange={set('graceS')} />
        </SettingsGroup>

        <SettingsGroup label={s.screen}>
          <SettingsRow first label={s.keepAwake} labelV="linkWrap"
            control={<Toggle label={s.keepAwake} value={settings.keepAwake} onChange={set('keepAwake')} />} />
          <SettingsRow label={s.haptics} control={<Toggle label={s.haptics} value={settings.haptics} onChange={set('haptics')} />} />
          <SettingsRow label={s.sounds} control={<Toggle label={s.sounds} value={settings.sounds} onChange={set('sounds')} />} />
          <SelectRow label={s.theme}
            options={[{ key: 'system', label: s.system }, { key: 'light', label: s.light }, { key: 'dark', label: s.dark }]}
            value={settings.theme} onChange={set('theme')} />
          {notifGranted ? null : (
            <SettingsRow label={s.notifications} value={s.notifOff} onPress={() => { Linking.openSettings(); }} />
          )}
        </SettingsGroup>

        <SettingsGroup label={s.data} style={{ paddingBottom: 10 }}>
          <SettingsRow first label={s.export} onPress={onExport} />
          <SettingsRow label={s.import} onPress={onImport} />
          <T v="noteWrap" color={error ? 'ink' : 'inkMuted'} style={{ paddingTop: 2 }}>{error ?? s.dataNote}</T>
        </SettingsGroup>

        <SettingsGroup label={s.about}>
          <SettingsRow first label={s.clioRow} onPress={() => { Linking.openURL(CLIONA_URL); }} />
          {/* TODO(sravan): privacy policy URL not decided; this path on CLIONA_URL is a placeholder. */}
          <SettingsRow label={s.privacy} onPress={() => { Linking.openURL(`${CLIONA_URL}/timer-privacy`); }} />
          <SettingsRow label={s.version} value={Constants.expoConfig?.version ?? ''} />
        </SettingsGroup>
      </ScrollView>

      <ReplaceSheet visible={pending !== null} busy={busy} onClose={() => setPending(null)} onConfirm={onReplace} />
    </Screen>
  );
}
