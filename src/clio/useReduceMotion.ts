// App-wide reduce motion (PHASES 3.7): read once on start and on its change event (initReduceMotion in
// _layout.tsx); every animated component reads the same value through useReduceMotion().
import { AccessibilityInfo } from 'react-native';
import { create } from 'zustand';

const useStore = create<{ on: boolean }>(() => ({ on: false }));
let started = false;

export function initReduceMotion() {
  if (started) return;
  started = true;
  AccessibilityInfo.isReduceMotionEnabled().then((on) => useStore.setState({ on })).catch(() => {});
  AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => useStore.setState({ on }));
}

export const useReduceMotion = () => useStore((s) => s.on);
export const reduceMotionNow = () => useStore.getState().on;
