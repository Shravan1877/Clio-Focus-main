// TopBar wired to the stores: the current subject's name and today's focus, including the running round.
import { elapsedAt } from '../core/engine';
import { useSettings } from '../store/settings';
import { useTimer } from '../store/timer';
import { TopBar } from './TopBar';

export function AppTopBar({ now }: { now: number }) {
  const subjectId = useSettings((s) => s.settings.subjectId);
  const subjects = useTimer((s) => s.subjects);
  const todayS = useTimer((s) => s.todayS);
  const t = useTimer((s) => s.t);
  const running = t.phase === 'focus' && t.leftAt === null ? Math.min(elapsedAt(t, now), t.phasePlannedS) : 0;
  const name = subjects.find((s) => s.id === subjectId)?.name ?? subjects[0]?.name ?? '';
  return <TopBar subject={name} todayS={todayS + running} />;
}
