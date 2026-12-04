// Settings store (CLAUDE.md 11). Changes apply to the next phase; a timer length change while idle
// also resets the ready screen's digits.
import { create } from 'zustand';
import type { Settings } from '../core/types';
import { DEFAULT_SETTINGS, getSettings, setSetting } from '../db/settings';
import { useTimer } from './timer';

interface SettingsStore {
  settings: Settings;
  load(): Promise<void>;
  update<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void>;
}

export const useSettings = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  async load() {
    set({ settings: await getSettings() });
  },
  async update(key, value) {
    await setSetting(key, value);
    set({ settings: { ...get().settings, [key]: value } });
    if (key === 'focusMin') useTimer.getState().applyFocusLength();
  },
}));
