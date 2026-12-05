import { buildBackup, parseBackup } from '../backup';

const rows = {
  subjects: [{ id: 1, name: 'general', created_at: 0, archived: 0 }, { id: 2, name: 'biochem', created_at: 5, archived: 0 }],
  sessions: [{
    id: 1, started_at: 1000, tz_offset_min: -330, planned_s: 1500, focused_s: 1500, ended_at: 2500,
    outcome: 'completed', excuse_used: 0, subject_id: 2,
  }],
  leaves: [{ id: 1, session_id: 1, left_at: 1200, back_at: null, counted: 1 }],
  goals: [{
    id: 1, kind: 'exams', is_win: 1, target_kind: 'hours', target_hours: 5, target_date: null, created_at: 0,
    won_at: null, closed_at: null, last_milestone: 25, missed_seen: 0,
  }],
  settings: [{ key: 'focusMin', value: '30' }, { key: 'onboarded', value: 'true' }],
  streak_events: [{
    id: 'a', app: 'cliocus', kind: 'day_hit', local_day: '2026-12-05', goal_min: 50, created_at: 1, updated_at: 1,
    deleted_at: null, device_id: 'd', dirty: 1,
  }],
  achievements: [{
    id: 'b', app: 'cliocus', kind: 'achievement', key: 'cliocus_hours_1', local_day: '2026-12-05', created_at: 1,
    updated_at: 1, deleted_at: null, device_id: 'd', dirty: 1,
  }],
};

describe('backup', () => {
  it('round-trips through JSON', () => {
    const file = buildBackup('cliocus', 123, rows);
    expect(file).toMatchObject({ app: 'cliocus', version: 2, exportedAt: 123 });
    expect(parseBackup(JSON.stringify(file))).toEqual(rows);
  });

  it('drops unknown columns', () => {
    const file = { ...buildBackup('cliocus', 1, rows), subjects: [{ id: 1, name: 'general', created_at: 0, archived: 0, extra: 'x' }] };
    expect(parseBackup(JSON.stringify(file))?.subjects).toEqual([{ id: 1, name: 'general', created_at: 0, archived: 0 }]);
  });

  it('reads a version 1 file (no streak or achievement tables)', () => {
    const { streak_events: _s, achievements: _a, ...v1 } = buildBackup('cliocus', 1, rows);
    expect(parseBackup(JSON.stringify({ ...v1, version: 1 }))).toEqual({ ...rows, streak_events: [], achievements: [] });
  });

  it('rejects bad files', () => {
    const ok = buildBackup('cliocus', 1, rows);
    expect(parseBackup('not json')).toBeNull();
    expect(parseBackup('null')).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, version: 3 }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, achievements: undefined }))).toBeNull();
    const { goals: _goals, ...noGoals } = ok;
    expect(parseBackup(JSON.stringify(noGoals))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, sessions: [1] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, subjects: [{ id: 1, name: { a: 1 } }] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ ...ok, leaves: [{ nope: 1 }] }))).toBeNull();
  });
});
