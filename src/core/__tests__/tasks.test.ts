import {
  afterCompletedRound, applyEdit, dots, goalFor, groupTasks, isOpen, newTask, openCount, plannedRange,
} from '../tasks';
import type { TaskRow } from '../types';

const task = (o: Partial<TaskRow> = {}): TaskRow => ({
  id: 2, title: 'biochem', goalKind: 'exams', roundsPlanned: 2, roundsDone: 0, doneAt: null, createdAt: 0,
  archived: false, deletedAt: null, ...o,
});

describe('strike off (only by completed rounds)', () => {
  test('a 1-round task strikes on its first completed round', () => {
    expect(afterCompletedRound(task({ roundsPlanned: 1 }), 50)).toEqual({ roundsDone: 1, doneAt: 50, struck: true });
  });
  test('a 3-round task strikes after the third, not before', () => {
    let t = task({ roundsPlanned: 3 });
    for (let i = 1; i <= 2; i++) {
      const r = afterCompletedRound(t, i);
      expect(r.struck).toBe(false);
      t = { ...t, roundsDone: r.roundsDone, doneAt: r.doneAt };
    }
    expect(afterCompletedRound(t, 3)).toEqual({ roundsDone: 3, doneAt: 3, struck: true });
  });
  test('"just focus" (id 1) never changes; a task with no round count never strikes', () => {
    expect(afterCompletedRound(task({ id: 1, roundsPlanned: null }), 9)).toEqual({ roundsDone: 0, doneAt: null, struck: false });
    expect(afterCompletedRound(task({ roundsPlanned: null, roundsDone: 7 }), 9)).toEqual({ roundsDone: 8, doneAt: null, struck: false });
  });
});

describe('editing', () => {
  test('lowering rounds stops at done + 1 on an open task, at done on a struck one', () => {
    expect(plannedRange(task({ roundsDone: 2, roundsPlanned: 4 }))).toEqual({ min: 3, max: 4 });
    expect(applyEdit(task({ roundsDone: 2, roundsPlanned: 4 }), { roundsPlanned: 1 })?.roundsPlanned).toBe(3);
    const struck = task({ roundsDone: 2, roundsPlanned: 2, doneAt: 10 });
    expect(plannedRange(struck)).toEqual({ min: 2, max: 4 });
    expect(applyEdit(struck, { roundsPlanned: 1 })).toMatchObject({ roundsPlanned: 2, doneAt: 10 });
  });
  test('a migrated task with 5 rounds done gets no stepper and keeps no round count', () => {
    const t = task({ roundsPlanned: null, roundsDone: 5, goalKind: null });
    expect(plannedRange(t)).toBeNull();
    expect(applyEdit(t, { roundsPlanned: 4 })?.roundsPlanned).toBeNull();
  });
  test('raising rounds on a struck task reopens it (and un-archives it)', () => {
    expect(applyEdit(task({ roundsDone: 2, roundsPlanned: 2, doneAt: 10, archived: true }), { roundsPlanned: 3 }))
      .toMatchObject({ roundsPlanned: 3, doneAt: null, archived: false });
  });
  test('an edit never strikes a task', () => {
    const r = applyEdit(task({ roundsDone: 1, roundsPlanned: 3 }), { roundsPlanned: 1 });
    expect(r).toMatchObject({ roundsPlanned: 2, doneAt: null });
    expect(isOpen(r!)).toBe(true);
  });
  test('titles are trimmed, 1 to 40 characters; "just focus" is never edited', () => {
    expect(applyEdit(task(), { title: '  read   ch.4 ' })?.title).toBe('read ch.4');
    expect(applyEdit(task(), { title: '   ' })).toBeNull();
    expect(applyEdit(task(), { title: 'x'.repeat(40) })?.title).toHaveLength(40);
    expect(applyEdit(task(), { title: 'x'.repeat(41) })).toBeNull();
    expect(applyEdit(task({ id: 1 }), { title: 'x' })).toBeNull();
    expect(newTask(' past paper 2019 ', 'exams', 9)).toEqual({ title: 'past paper 2019', goalKind: 'exams', roundsPlanned: 4 });
    expect(newTask('', 'exams')).toBeNull();
    expect(newTask('a', null)?.roundsPlanned).toBe(1);
  });
});

test('dots for 0, 1 and 4 rounds, and none without a round count', () => {
  expect(dots(0, 2)).toEqual([false, false]);
  expect(dots(1, 1)).toEqual([true]);
  expect(dots(2, 4)).toEqual([true, true, false, false]);
  expect(dots(3, null)).toEqual([]);
});

test('the goal a task counts toward: its own if active, else the win goal', () => {
  expect(goalFor(task({ goalKind: 'biz' }), ['exams', 'biz'])).toBe('biz');
  expect(goalFor(task({ goalKind: 'work' }), ['exams', 'biz'])).toBe('exams');
  expect(goalFor(task({ goalKind: null }), ['exams', 'biz'])).toBe('exams');
  expect(goalFor(task({ id: 1, goalKind: 'biz' }), ['exams', 'biz'])).toBe('exams');
  expect(goalFor(null, [])).toBeNull();
});

test('grouping: win goal first, no-goal and inactive kinds under it, done today newest first, the rest hidden', () => {
  const T = 1000;
  const list = [
    task({ id: 5, title: 'pitch', goalKind: 'biz', createdAt: 1 }),
    task({ id: 3, title: 'old subject', goalKind: null, roundsPlanned: null, createdAt: 2 }),
    task({ id: 4, title: 'dropped goal', goalKind: 'work', createdAt: 3 }),
    task({ id: 2, title: 'read', goalKind: 'exams', createdAt: 0 }),
    task({ id: 6, title: 'struck today a', doneAt: T + 1 }),
    task({ id: 7, title: 'struck today b', doneAt: T + 5 }),
    task({ id: 8, title: 'struck yesterday', doneAt: T - 1 }),
    task({ id: 9, title: 'archived', doneAt: T + 2, archived: true }),
    task({ id: 10, title: 'deleted', deletedAt: 4 }),
    task({ id: 1, title: 'general', goalKind: null, roundsPlanned: null }),
  ];
  const g = groupTasks(list, ['exams', 'biz'], T);
  expect(g.groups.map((x) => [x.kind, x.tasks.map((t) => t.id)])).toEqual([['exams', [2, 3, 4]], ['biz', [5]]]);
  expect(g.doneToday.map((t) => t.id)).toEqual([7, 6]);
  expect(groupTasks(list, ['biz'], T).groups.map((x) => x.kind)).toEqual(['biz']);
  expect(groupTasks([task({ goalKind: 'exams' })], ['exams', 'biz'], T).groups.map((x) => x.kind)).toEqual(['exams']);
  expect(openCount(list)).toBe(4);
});
