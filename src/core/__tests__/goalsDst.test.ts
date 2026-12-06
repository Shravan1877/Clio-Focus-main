// Goal deadlines across DST (Sravan, 6 Dec 2026): the deadline is the end of the local day, whatever its length.
// The zone must be set when the process starts (Node ignores a later change on Windows), so outside Europe/London
// this file runs itself again in a child jest with TZ=Europe/London and checks that run passed.
import { spawnSync } from 'child_process';
import { daysLeft, deadlineEnd, goalStatus, minDeadline, progressHours } from '../goals';
import type { GoalRow } from '../types';

const ZONE = 'Europe/London';
const inZone = process.env.TZ === ZONE;
const here = inZone ? test : test.skip;

if (!inZone) {
  test(`runs in ${ZONE} (a child jest)`, () => {
    const r = spawnSync(process.execPath, [require.resolve('jest/bin/jest'), '--runTestsByPath', __filename, '--ci'],
      { env: { ...process.env, TZ: ZONE }, encoding: 'utf8', cwd: process.cwd() });
    if (r.status !== 0) throw new Error(`${r.stdout}\n${r.stderr}`);
    expect(r.stderr).toMatch(/Tests:\s+3 passed, 3 total/);
  }, 120_000);
}

const goal = (deadline: string): GoalRow => ({
  id: 1, kind: 'exams', isWin: true, targetHours: 2, deadline, createdAt: 0, wonAt: null, failedAt: null,
  closedAt: null, lastMilestone: 0, missedSeen: false,
});
const s = (startedAt: number) => ({ startedAt, focusedS: 3600, outcome: 'completed' as const });

here('the zone really has DST here', () => {
  expect(new Date(2026, 5, 1).getTimezoneOffset()).toBe(-60);
  expect(new Date(2026, 0, 1).getTimezoneOffset()).toBe(0);
});

here('spring forward (29 mar 2026, a 23-hour day): the deadline ends at local midnight', () => {
  const g = goal('2026-03-29');
  const end = deadlineEnd(g);
  expect(new Date(end).getHours()).toBe(0);
  expect(end - new Date(2026, 2, 29).getTime()).toBe(23 * 3_600_000);
  const lastMinute = new Date(2026, 2, 29, 23, 59).getTime();
  expect(progressHours(g, [s(new Date(2026, 2, 29, 9).getTime()), s(lastMinute)])).toBe(2);
  expect(progressHours(g, [s(new Date(2026, 2, 29, 9).getTime()), s(new Date(2026, 2, 30, 0, 1).getTime())])).toBe(1);
  expect(goalStatus(g, 1, lastMinute)).toBe('active');
  expect(goalStatus(g, 1, end)).toBe('failed');
  expect(daysLeft('2026-03-30', new Date(2026, 2, 28, 23).getTime())).toBe(2);
  expect(minDeadline(new Date(2026, 2, 28, 23, 30).getTime())).toBe('2026-03-29');
});

here('fall back (25 oct 2026, a 25-hour day): the extra hour belongs to the deadline day', () => {
  const g = goal('2026-10-25');
  const end = deadlineEnd(g);
  expect(end - new Date(2026, 9, 25).getTime()).toBe(25 * 3_600_000);
  expect(goalStatus(g, 1, end - 60_000)).toBe('active');
  expect(goalStatus(g, 1, end + 60_000)).toBe('failed');
  expect(daysLeft('2026-10-26', new Date(2026, 9, 25, 0, 30).getTime())).toBe(1);
});
