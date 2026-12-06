// TopBar wired to the stores: the current task (or "just focus") with its dots, and today's focus including the
// running round. The menu button opens T7, the task chip T6 (in every phase), the today chip /stats (CLAUDE.md 6, 17).
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { copy } from '../copy';
import { elapsedAt } from '../core/engine';
import type { GoalKind } from '../core/types';
import { activeGoals } from '../db/goals';
import { useSettings } from '../store/settings';
import { useTimer } from '../store/timer';
import { MenuSheet } from './sheets/MenuSheet';
import { TaskPicker } from './sheets/TaskPicker';
import { TopBar } from './TopBar';

export function AppTopBar({ now, onSheet }: { now: number; onSheet?: (open: boolean) => void }) {
  const router = useRouter();
  const taskId = useSettings((s) => s.settings.taskId);
  const tasks = useTimer((s) => s.tasks);
  const todayS = useTimer((s) => s.todayS);
  const t = useTimer((s) => s.t);
  const [sheet, setSheet] = useState<'menu' | 'task' | null>(null);
  const [goals, setGoals] = useState<GoalKind[]>([]);
  const show = (s: 'menu' | 'task' | null) => { setSheet(s); onSheet?.(s !== null); };
  const openPicker = async () => {
    setGoals((await activeGoals()).map((g) => g.kind));
    show('task');
  };

  const running = t.phase === 'focus' && t.leftAt === null ? Math.min(elapsedAt(t, now), t.phasePlannedS) : 0;
  const task = tasks.find((x) => x.id === taskId);
  return (
    <>
      <TopBar
        task={task?.title ?? copy.tasks.none}
        done={task?.roundsDone ?? 0}
        planned={task?.roundsPlanned ?? null}
        todayS={todayS + running}
        onMenu={() => show('menu')}
        onTask={openPicker}
        onToday={() => router.push('/stats')}
      />
      <MenuSheet visible={sheet === 'menu'} onClose={() => show(null)} />
      <TaskPicker visible={sheet === 'task'} goals={goals} onClose={() => show(null)} />
    </>
  );
}
