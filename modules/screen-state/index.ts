import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';
const native = Platform.OS === 'android' ? requireNativeModule('ScreenState') : null;
export const isInteractive = (): boolean => (native ? native.isInteractive() : true);
export const lastScreenOffAt = (): number | null => (native ? native.lastScreenOffAt() : null);
