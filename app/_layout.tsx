// Root: fonts → migrate() → settings → timer.hydrate → notification setup → AppState listener → Stack.
// Watches t.pending and shows that screen (CLAUDE.md 11). Onboarding redirect comes in Phase 4.
// Reduce motion is read once here and on its change event (PHASES 3.7).
import { useEffect, useState } from 'react';
import { Stack, usePathname, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Nunito_500Medium,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
  Nunito_900Black,
} from '@expo-google-fonts/nunito';
import { now } from '../src/core/debugTime';
import { initReduceMotion } from '../src/clio/useReduceMotion';
import { migrate } from '../src/db/migrations';
import { startAppStateListener } from '../src/services/appState';
import { setupNotifications } from '../src/services/notifications';
import { initSound } from '../src/services/sound';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';

SplashScreen.preventAutoHideAsync();

// PHASE 4: add '/goal-won' when G2 exists
const ROUTES = { done: '/done', left: '/left' } as const;
const PAGE = { animation: 'slide_from_right', animationDuration: 320 } as const;

export default function RootLayout() {
  const [fonts] = useFonts({ Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const pending = useTimer((s) => s.t.pending);

  useEffect(() => {
    initReduceMotion();
    (async () => {
      await migrate();
      await useSettings.getState().load();
      await initSound();
      await useTimer.getState().hydrate(now());
      await setupNotifications();
      startAppStateListener();
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (fonts && ready) SplashScreen.hideAsync();
  }, [fonts, ready]);

  useEffect(() => {
    if (!ready || !pending || pending.screen === 'goal-won') return;
    const route = ROUTES[pending.screen];
    if (pathname !== route) router.push(route);
  }, [ready, pending, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!fonts || !ready) return null;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* pages slide in from the right (DESIGN §12.7) */}
      <Stack.Screen name="stats" options={PAGE} />
      <Stack.Screen name="goals" options={PAGE} />
      <Stack.Screen name="settings" options={PAGE} />
    </Stack>
  );
}
