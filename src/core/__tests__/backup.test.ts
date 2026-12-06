import { buildBackup, parseBackup } from '../backup';

const rows = {
  tasks: [
    {
      id: 1, title: 'general', goal_kind: null, rounds_planned: null, rounds_done: 0, done_at: null, created_at: 0,
      archived: 0, updated_at: 0, deleted_at: null, device_id: '', dirty: 1,
    },
    {
      id: 2, title: 'biochem', goal_kind: 'exams', rounds_planned: 2, rounds_done: 2, done_at: 9, created_at: 5,
      archived: 0, updated_at: 9, deleted_at: null, device_id: 'd', dirty: 1,
    },
  ],
  sessions: [{
    id: 1, started_at: 1000, tz_offset_min: -330, planned_s: 1500, focused_s: 1500, ended_at: 2500,
    outcome: 'completed', excuse_used: 0, task_id: 2,
  }],
  leaves: [{ id: 1, session_id: 1, left_at: 1200, back_at: null, counted: 1 }],
  goals: [{
    id: 1, kind: 'exams', is_win: 1, target_hours: 5, deadline: '2026-12-20', created_at: 0,
    won_at: null, failed_at: null, closed_at: null, last_milestone: 25, missed_seen: 0,
  }, {
    id: 2, kind: 'biz', is_win: 0, target_hours: 50, deadline: null, created_at: 0,
    won_at: 7, failed_at: null, closed_at: null, last_milestone: 75, missed_seen: 0,
  }, {
    id: 3, kind: 'work', is_win: 1, target_hours: 10, deadline: '2026-11-01', created_at: 0,
    won_at: null, failed_at: 8, closed_at: 9, last_milestone: 0, missed_seen: 1,
  }],
  settings: [{ key: 'focusMin', value: '30' }, { key: 'taskId', value: '2' }],
  streak_events: [{
    id: 'a', app: 'cliocus', kind: 'day_hit', local_day: '2026-12-05', goal_min: 50, created_at: 1, updated_at: 1,
    deleted_at: null, device_id: 'd', dirty: 1,
  }],
  achievements: [{
    id: 'b', app: 'cliocus', kind: 'achievement', key: 'cliocus_hours_1', local_day: '2026-12-05', created_at: 1,
    updated_at: 1, deleted_at: null, device_id: 'd', dirty: 1,
  }],
};

// goals as versions 1–3 wrote them (target_kind / target_date), and as version 4 reads them
const oldGoals = [
  { id: 1, kind: 'exams', is_win: 1, target_kind: 'exam_date', target_hours: 5, target_date: '2026-12-20', created_at: 0,
    won_at: null, closed_at: null, last_milestone: 25, missed_seen: 0 },
  { id: 2, kind: 'biz', is_win: 0, target_kind: null, target_hours: null, target_date: null, created_at: 0,
    won_at: null, closed_at: null, last_milestone: 0, missed_seen: 0 },
  { id: 3, kind: 'work', is_win: 1, target_kind: 'hours', target_hours: 10, target_date: null, created_at: 0,
    won_at: 4, closed_at: 9, last_milestone: 75, missed_seen: 1 },
];
const oldGoalsAsV4 = [
  { id: 1, kind: 'exams', is_win: 1, target_hours: 5, deadline: '2026-12-20', created_at: 0,
    won_at: null, failed_at: null, closed_at: null, last_milestone: 25, missed_seen: 0 },
  { id: 2, kind: 'biz', is_win: 0, target_hours: null, deadline: null, created_at: 0,
    won_at: null, failed_at: null, closed_at: null, last_milestone: 0, missed_seen: 0 },
  { id: 3, kind: 'work', is_win: 1, target_hours: 10, deadline: null, created_at: 0,
    won_at: 4, failed_at: null, closed_at: 9, last_milestone: 75, missed_seen: 1 },
];

// the same user's data as a version 2 file wrote it (subjects, subject_id, subjectId)
const v2 = {
  app: 'cliocus', version: 2, exportedAt: 1,
  subjects: [{ id: 1, name: 'general', created_at: 0, archived: 0 }, { id: 2, name: 'biochem', created_at: 5, archived: 1 }],
  sessions: [{ ...rows.sessions[0], task_id: undefined, subject_id: 2 }],
  leaves: rows.leaves,
  goals: oldGoals,
  settings: [{ key: 'focusMin', value: '30' }, { key: 'subjectId', value: '2' }],
  streak_events: rows.streak_events,
  achievements: rows.achievements,
};
const v2AsTasks = {
  ...rows,
  goals: oldGoalsAsV4,
  tasks: [
    rows.tasks[0],
    {
      id: 2, title: 'biochem', goal_kind: null, rounds_planned: null, rounds_done: 0, done_at: null, created_at: 5,
      archived: 1, updated_at: 5, deleted_at: null, device_id: '', dirty: 1,
    },
  ],
};

describe('backup', () => {
  it('round-trips a version 4 file through JSON (deadlines, won and failed goals)', () => {
    const file = buildBackup('cliocus', 123, rows);
    expect(file).toMatchObject({ app: 'cliocus', version: 4, exportedAt: 123 });
    expect(parseBackup(JSON.stringify(file))).toEqual(rows);
  });

  it('reads a version 3 file: exam_date goals get their date as the deadline, the rest none', () => {
    const v3 = { ...buildBackup('cliocus', 1, rows), version: 3, goals: oldGoals };
    expect(parseBackup(JSON.stringify(v3))).toEqual({ ...rows, goals: oldGoalsAsV4 });
  });

  it('drops unknown columns', () => {
    const file = { ...buildBackup('cliocus', 1, rows), tasks: [{ ...rows.tasks[0], extra: 'x' }] };
    expect(parseBackup(JSON.stringify(file))?.tasks).toEqual([rows.tasks[0]]);
  });

  it('reads a version 2 file: subjects become tasks, subject_id and subjectId become task_id and taskId', () => {
    expect(parseBackup(JSON.stringify(v2))).toEqual(v2AsTasks);
  });

  it('reads a version 1 file (subjects, no streak or achievement tables)', () => {
    const { streak_events: _s, achievements: _a, ...v1 } = v2;
    expect(parseBackup(JSON.stringify({ ...v1, version: 1 }))).toEqual({ ...v2AsTasks, streak_events: [], achievements: [] });
  });

  it('rejects bad files', () => {
    const ok = buildBackup('cliocus', 1, rows);
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup('null')).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, version: 5 }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, achievements: undefined }))).toBeNull();
    const { goals: _goals, ...noGoals } = ok;
    expect(parseBackup(JSON.stringify(noGoals))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, sessions: [1] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, tasks: [{ id: 1, title: { a: 1 } }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, tasks: [{ id: 3, rounds_done: 1 }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, leaves: [{ nope: 1 }] }))).toBeNull();
    // a version 3 file must have tasks, a version 2 file subjects
    const { tasks: _t, ...noTasks } = ok;
    expect(parseBackup(JSON.stringify({ ...noTasks, subjects: v2.subjects }))).toBeNull();
    const { subjects: _sub, ...noSubjects } = v2;
    expect(parseBackup(JSON.stringify({ ...noSubjects, tasks: rows.tasks }))).toBeNull();
  });
});
