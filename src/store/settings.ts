// Settings store (CLAUDE.md 11). Changes apply to the next phase; a timer length change while idle
// also resets the ready screen's digits. A daily goal change re-checks today's streak day. The device id (progress
// records) is made on the first load.
import { create } from 'zustand';
import { now } from '../core/debugTime';
import type { Settings } from '../core/types';
import { uuidv4 } from '../core/uuid';
import { DEFAULT_SETTINGS, getSettings, setSetting } from '../db/settings';
import { useProgress } from './progress';
import { useTimer } from './timer';

interface SettingsStore {
  settings: Settings;
  load(): Promise<void>;
  update<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void>;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  async load() {
    const settings = await getSettings();
    if (!settings.deviceId) {
      settings.deviceId = uuidv4();
      await setSetting('deviceId', settings.deviceId);
    }
    set({ settings });
  },
  async update(key, value) {
    await setSetting(key, value);
    set({ settings: { ...get().settings, [key]: value } });
    if (key === 'focusMin') useTimer.getState().applyFocusLength();
    if (key === 'dailyGoalMin') useProgress.getState().check(now()).catch(() => {});
  },
}));
