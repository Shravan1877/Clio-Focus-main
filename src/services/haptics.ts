// DESIGN §14. All no-ops when the vibration setting is off. Never during focus for books.
import * as Haptics from 'expo-haptics';
import { useSettings } from '../store/settings';

const on = () => useSettings.getState().settings.haptics;
const safe = (p: () => Promise<void>) => { if (on()) p().catch(() => {}); };

export const light = () => safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
export const selection = () => safe(() => Haptics.selectionAsync());
export const success = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
export const warning = () => safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning));
