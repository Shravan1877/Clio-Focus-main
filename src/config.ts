export const APP_NAME = 'cliocus';               // decided. Play listing title: "Cliocus: Focus Timer"
export const CLIONA_URL = 'https://www.thecliona.com'; // the official site (Sravan, 6 Dec 2026); terms live there
export const BOOK_MINUTES = 5;                   // book 1 lands on start, then one every 5 focused minutes
export const LOCK_WINDOW_MS = 1500;              // screen-off within this of backgrounding = lock
export const LEAVE_CHECK_DELAY_MS = 1000;        // wait before classifying a background event
export const IDLE_OPEN_HOURS = 48;               // app opened after this long = idle_open line
export const SESSION_GAP_MS = 2 * 3_600_000;     // a session ends 2 h after its last round
// The 3-2-1 on T1 before a round starts (Sravan, 6 Dec 2026). 'every_start': every start; 'after_fail': only the
// first start after T5's "go again"; 'off': none. The round's clock starts when it ends.
export const START_COUNTDOWN: 'every_start' | 'after_fail' | 'off' = 'every_start';
export const COUNTDOWN_S = 3;
export const NOTIF_CHANNEL = 'timer';
export const EXPORT_PREFIX = `${APP_NAME}-export-`; // + YYYY-MM-DD + .json

// P1 pull-down options (DESIGN §1.1). Defaults live in src/db/settings.ts.
export const FOCUS_OPTIONS = [15, 20, 25, 30, 45, 50, 60];
export const REST_OPTIONS = [3, 5, 10, 15];
export const LONG_REST_OPTIONS = [10, 15, 20, 30];
export const LONG_AFTER_OPTIONS = [2, 3, 4, 5, 6];
export const GRACE_OPTIONS = [5, 8, 15, 30];
export const DAILY_GOAL_OPTIONS = [25, 50, 75, 100, 150]; // minutes a day (CLAUDE.md 21.4), default 50

export const TASK_OPEN_MAX = 12;                 // open tasks (not struck, archived or deleted; "just focus" not counted)
export const TASK_TITLE_MAX = 40;
export const TASK_ROUNDS_MAX = 4;                // a task has 1..4 rounds
export const EXAM_DEFAULT_DAYS = 30;             // O3 date field default: today + 30

// Stack and shelf (DESIGN §7.1, §10.22, §12.6)
export const STACK_AREA = { small: 240, normal: 300, large: 340 }; // by screen height, see stackAreaFor()
export const STACK_AREA_DONE = 268;              // T4
export const STACK_AREA_LEFT = 262;              // T5
export const SHELF_W = { timer: 260, rest: 290, left: 330 };
export const BOOK_H = 26;
export const MIN_BOOK_H = 13;
export const FULL_BOOKS = 6;                     // books at full height; above this they compress
export const STACK_BUDGET_H = 156;               // FULL_BOOKS × BOOK_H
export const BOOK_W = { min: 142, max: 176, step: 2, minDiff: 8 };
export const BOOK_OFFSET_MAX = 8;
export const MAX_FALLEN = 6;
// S1 shelf (DESIGN §10.22, §10.25, mockup): mini books h10, widths 34–44 step 2, offsets −2/0/+2; columns 48 wide
export const MINI_BOOK = { h: 10, minW: 34, step: 2, kinds: 6, offset: 2 };
export const SHELF_COL_W = 48;
export const HOP_AIR_FALLBACK_MS = 300;          // only when a file has no hop_air marker

// Progress records (streak days, freezes, achievements) follow the cosmetics kit's record rules: deterministic
// UUIDv5 ids under the kit's namespace (its src/constants.ts). NEVER CHANGE IT: it would change every record id.
export const ID_NAMESPACE = 'd46e442b-3acd-4314-99c6-6dd48ae54f1b';
export const RECORD_APP = 'cliocus';
