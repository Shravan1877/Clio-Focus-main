// The app clock (debugTime.now) as state, refreshed every second while `running`.
import { useEffect, useState } from 'react';
import { now } from '../core/debugTime';

export function useClock(running: boolean, onTick?: (t: number) => void) {
  const [t, setT] = useState(now());
  useEffect(() => {
    setT(now());
    if (!running) return;
    const id = setInterval(() => {
      const n = now();
      setT(n);
      onTick?.(n);
    }, 1000);
    return () => clearInterval(id);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  return t;
}
