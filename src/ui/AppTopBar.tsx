// TopBar wired to the stores: the current subject's name and today's focus, including the running round.
// The menu button opens T7, the subject chip T6 (in every phase), the today chip /stats (CLAUDE.md 6, 17).
import { useState } from 'react';
import { copy } from '../copy';
import { useRouter } from 'expo-router';
import { elapsedAt } from '../core/engine';
import { useSettings } from '../store/settings';
import { useTimer } from '../store/timer';
import { MenuSheet } from './sheets/MenuSheet';
import { SubjectSheet } from './sheets/SubjectSheet';
import { TopBar } from './TopBar';

export function AppTopBar({ now, onSheet }: { now: number; onSheet?: (open: boolean) => void }) {
  const router = useRouter();
  const taskId = useSettings((s) => s.settings.taskId);
  const tasks = useTimer((s) => s.tasks);
  const todayS = useTimer((s) => s.todayS);
  const t = useTimer((s) => s.t);
  const [sheet, setSheet] = useState<'menu' | 'subject' | null>(null);
  const show = (s: 'menu' | 'subject' | null) => { setSheet(s); onSheet?.(s !== null); };

  const running = t.phase === 'focus' && t.leftAt === null ? Math.min(elapsedAt(t, now), t.phasePlannedS) : 0;
  const name = tasks.find((x) => x.id === taskId)?.title ?? copy.tasks.none;
  return (
    <>
      <TopBar
        subject={name}
        todayS={todayS + running}
        onMenu={() => show('menu')}
        onSubject={() => show('subject')}
        onToday={() => router.push('/stats')}
      />
      <MenuSheet visible={sheet === 'menu'} onClose={() => show(null)} />
      <SubjectSheet visible={sheet === 'subject'} onClose={() => show(null)} />
    </>
  );
}
