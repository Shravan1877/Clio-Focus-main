// Root: fonts → migrate() → settings → timer.hydrate → notification setup → AppState listener → Stack.
// Watches t.pending and shows that screen (CLAUDE.md 11). Not onboarded yet → O1 (PHASES 4.3).
// Reduce motion is read once here and on its change event (PHASES 3.7).
// The cosmetics kit starts first; its provider hosts the unlock reveal, held back during focus (PHASES 8.2, 8.5).
import { useEffect, useRef, useState } from 'react';
import { Appearance } from 'react-native';
import { Stack, usePathname, useRouter } from 'expo-router';
import { CosmeticsProvider } from 'clio-cosmetics';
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
import { PENDING_ROUTES, pendingKey, pendingRouteFor } from '../src/core/pendingRoute';
import { initReduceMotion } from '../src/clio/useReduceMotion';
import { migrate } from '../src/db/migrations';
import { startAppStateListener } from '../src/services/appState';
import { initCosmeticsKit, startRevealGate } from '../src/services/cosmetics';
import { setupNotifications } from '../src/services/notifications';
import { initSound } from '../src/services/sound';
import { useSettings } from '../src/store/settings';
import { useTimer } from '../src/store/timer';

SplashScreen.preventAutoHideAsync();
initCosmeticsKit();

const PAGE = { animation: 'slide_from_right', animationDuration: 320 } as const;
const TEAL = { animation: 'fade', animationDuration: 240 } as const;

export default function RootLayout() {
  const [fonts] = useFonts({ Nunito_500Medium, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black });
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const pending = useTimer((s) => s.t.pending);
  const onboarded = useSettings((s) => s.settings.onboarded);
  const theme = useSettings((s) => s.settings.theme);
  const [routed, setRouted] = useState(false);   // the first-launch redirect has run
  const shownKey = useRef<string | null>(null);   // the pending record last pushed: each is shown once

  useEffect(() => {
    initReduceMotion();
    (async () => {
      await migrate();
      await useSettings.getState().load();
      await initSound();
      await useTimer.getState().hydrate(now());
      await startRevealGate().catch(() => {});
      await setupNotifications();
      startAppStateListener();
      setReady(true);
    })();
  }, []);

  // the cosmetics kit's wardrobe and reveal read the system scheme: hand them P1's theme ('auto' = follow the phone)
  useEffect(() => { Appearance.setColorScheme(theme === 'system' ? 'auto' : theme); }, [theme]);

  // after hydrate: not onboarded → O1. The splash stays up until the redirect, so T1 never flashes.
  useEffect(() => {
    if (!fonts || !ready || routed) return;
    if (!onboarded && !pathname.startsWith('/onboarding')) router.replace('/onboarding/hello');
    setRouted(true);
    requestAnimationFrame(() => { SplashScreen.hideAsync(); });
  }, [fonts, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready || !routed || !onboarded || !pending) return;
    // once per record: a page opened from T4/T5 (menu, today chip) isn't covered by the same screen again
    if (pathname === PENDING_ROUTES[pending.screen]) shownKey.current = pendingKey(pending);
    const route = pendingRouteFor(pending, pathname, shownKey.current);
    if (!route) return;
    shownKey.current = pendingKey(pending);
    router.push(route);
  }, [ready, routed, onboarded, pending, pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!fonts || !ready) return null;
  return (
    <CosmeticsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        {/* pages slide in from the right (DESIGN §12.7) */}
        <Stack.Screen name="stats" options={PAGE} />
        <Stack.Screen name="goals" options={PAGE} />
        <Stack.Screen name="tasks" options={PAGE} />
        <Stack.Screen name="settings" options={PAGE} />
        <Stack.Screen name="wardrobe" options={PAGE} />
        {/* brand-teal screens: onboarding and the goal editor (one teal layer), G2 */}
        <Stack.Screen name="onboarding" options={TEAL} />
        <Stack.Screen name="goal-won" options={TEAL} />
      </Stack>
    </CosmeticsProvider>
  );
}
