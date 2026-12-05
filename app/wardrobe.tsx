// Wardrobe (PHASES 8.4, CLAUDE 21.3): the kit's own <Wardrobe /> screen, opened from the menu sheet. Not in the mockup;
// it keeps the kit's look and has its own title and close button. Locked prizes show their goal and progress
// (wardrobeGoals, the same counts the achievements use, PHASES 7.2 / 7.3).
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { Wardrobe } from 'clio-cosmetics';
import { wardrobeGoals } from '../src/core/achievements';
import { now } from '../src/core/debugTime';
import type { SessionRow } from '../src/core/types';
import { listSessions } from '../src/db/sessions';
import { useProgress } from '../src/store/progress';
import { Screen } from '../src/ui/Screen';

export default function WardrobeScreen() {
  const router = useRouter();
  const streak = useProgress((s) => s.streak);
  const [sessions, setSessions] = useState<SessionRow[]>([]);

  useEffect(() => {
    listSessions(0, now() + 1).then(setSessions).catch(() => {});
  }, []);

  const goals = useMemo(() => wardrobeGoals({ sessions, streak }), [sessions, streak]);

  return (
    <Screen>
      <Wardrobe onClose={() => router.back()} goals={goals} />
    </Screen>
  );
}
