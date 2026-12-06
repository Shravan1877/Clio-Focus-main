export type Phase = 'idle' | 'focus' | 'rest' | 'long_rest';

export type Pending =
  | { screen: 'done'; sessionId: number; minutes: number; books: number; seed: number; line: string;
      goalJustWon: boolean; showClionaLine: boolean;
      goal?: PendingGoal | null                                             // hours around this round of the goal it counted toward
      task?: PendingTask | null }                                           // the task the round ran on; null: "just focus"
  | { screen: 'left'; sessionId: number; minutes: number; books: number; seed: number; leftAt: number;
      leavesToday: number; line: string; excuseAvailable: boolean; gaveUp: boolean }
  | { screen: 'goal-won' };

// T4's goal card: the goal the round counted toward (13.T). kind / isWin / deadline: deadlines (Sravan, 6 Dec 2026);
// a record saved before them has none (the card then reads as the win goal, with no deadline line).
export interface PendingGoal {
  beforeH: number; afterH: number; targetH: number;
  kind?: GoalKind; isWin?: boolean; deadline?: string | null;
}

// T4's task chip (v1.1): the round's task after it was counted. planned null: no round count.
export interface PendingTask { id: number; title: string; done: number; planned: number | null; struck: boolean }

export interface TimerState {
  phase: Phase;
  phaseStartedAt: number | null;   // ms of the current running segment; null when idle or paused
  phasePlannedS: number;           // full length of the current phase
  elapsedBeforeS: number;          // seconds done before the current running segment
  sessionId: number | null;        // set during focus only
  roundsDone: number;              // completed focus rounds in this session's cycle
  leftAt: number | null;           // set while a leave is pending
  pending: Pending | null;         // screen the app must show next
  roundStartedAt: number | null;   // start of the latest focus round; seeds its books, kept through rest
  lastRoundEndAt: number | null;   // end of the latest round (completed or failed); the session ends 2 h after it
  excusePassUsed: boolean;         // "it was a call" is once per session
}

export interface EngineSettings { focusMin: number; restMin: number; longRestMin: number; roundsBeforeLong: number; }

export type GoalKind = 'exams' | 'studies' | 'biz' | 'work';

export type Bank =
  | 'leave' | 'excuse' | 'nudge' | 'complete' | 'rest' | 'goal_progress' | 'goal_win' | 'goal_missed'
  | 'idle_open' | 'first_session' | 'notif_rest' | 'notif_back' | 'stats_peek';

export type FocusBucket = 'short' | 'mid' | 'long';
export type PctBucket = 'early' | 'mid' | 'late';
export type TodayBucket = 'none' | 'few' | 'many';

export interface Line {
  id: string;
  bank: Bank;
  tier: 0 | 1 | 2 | 3;
  focus: FocusBucket | 'any';
  goal: GoalKind | 'any';
  pct?: PctBucket | 'any';
  today?: TodayBucket | 'any';
  text: string;
  spicy: string | null;
}

export interface LineCtx {
  tier?: 1 | 2 | 3;
  focusMin?: number;
  pct?: number;        // 0-100, share of the planned time done
  doneToday?: number;  // focus rounds completed today before this one
  goals: GoalKind[];
  language: 'clean' | 'spicy';
  slots: Record<string, string>;
}

export type Outcome = 'running' | 'completed' | 'left' | 'cancelled';

export interface SessionRow {
  id: number;
  startedAt: number;      // UTC ms
  tzOffsetMin: number;
  plannedS: number;
  focusedS: number;
  endedAt: number | null;
  outcome: Outcome;
  excuseUsed: boolean;
  taskId: number;         // 1 = "just focus" (no task)
}

// A task (v1.1, Phase 10): the old subject row with a goal and a round count. Struck off only by the timer.
export interface TaskRow {
  id: number;
  title: string;
  goalKind: GoalKind | null;     // null: no goal (migrated subjects); counts toward the win goal
  roundsPlanned: number | null;  // 1..4; null: no round count (migrated subjects), never struck
  roundsDone: number;            // completed rounds run on it
  doneAt: number | null;         // struck off at
  createdAt: number;
  archived: boolean;
  deletedAt: number | null;
}

export interface GoalRow {
  id: number;
  kind: GoalKind;
  isWin: boolean;
  targetHours: number | null; // null: tracked only (a second goal from before deadlines): it can't be won or fail
  deadline: string | null;    // YYYY-MM-DD local: the goal ends at the end of that day. null: no deadline
  createdAt: number;
  wonAt: number | null;
  failedAt: number | null;    // set once the deadline day ended short of the target; never cleared
  closedAt: number | null;
  lastMilestone: 0 | 25 | 50 | 75;
  missedSeen: boolean;
}

export interface Settings {
  onboarded: boolean;
  helloSeen: boolean;      // O1's pop played (once ever)
  focusMin: number;
  restMin: number;
  longRestMin: number;
  roundsBeforeLong: number;
  graceS: number;
  language: 'clean' | 'spicy';
  theme: 'system' | 'light' | 'dark';
  keepAwake: boolean;
  haptics: boolean;
  sounds: boolean;
  taskId: number;         // the current task; 1 = "just focus"
  clionaLineDay: string;  // YYYY-MM-DD or ''
  dailyGoalMin: number;   // minutes a day that count a streak day (CLAUDE.md 21.4)
  deviceId: string;       // made once on first run (progress records' device_id); '' until then
}
