import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// PHASE 3 (3.7): replace with the app-wide reduce-motion value read once on start.
export function useReduceMotion() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => alive && setOn(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => { alive = false; sub.remove(); };
  }, []);
  return on;
}
