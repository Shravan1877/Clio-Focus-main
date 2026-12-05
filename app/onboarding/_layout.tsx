// Onboarding and the goal editor (CLAUDE.md 17): one brand-teal layer for every step, so the bubbles persist and
// glide to each step's homes (DESIGN §12.4.4). Steps are transparent; each brings its own content in (StepIn).
import { useState } from 'react';
import { Stack, usePathname } from 'expo-router';
import { BubbleSet, ENTER_O1, TealScreen } from '../../src/ui/TealScreen';

const SETS: Record<string, BubbleSet> = { hello: 'o1', goals: 'o2', win: 'o3', notify: 'o4' };

export default function OnboardingLayout() {
  const pathname = usePathname();
  const set = SETS[pathname.split('/').pop() ?? ''] ?? 'o2';
  // O1's first appearance brings the bubbles in (§12.4.4); the goal editor starts on O2 with them in place
  const [entrance] = useState(set === 'o1' ? ENTER_O1 : undefined);
  return (
    <TealScreen bubbles={set} entrance={entrance}>
      <Stack screenOptions={{ headerShown: false, animation: 'none', contentStyle: { backgroundColor: 'transparent' } }} />
    </TealScreen>
  );
}
