# Cliocus spec · part 18 · copy

## 18. `src/copy.ts` (write exactly this)

```ts
export const copy = {
  common: { next: 'next', back: 'back', save: 'save', close: 'close' },
  units: { minute: '{n} minute', minutes: '{n} minutes', day: '{n} day', days: '{n} days' },
  goalKinds: { exams: 'ace exams', studies: 'better at studies', biz: 'build a biz', work: 'work' },
  hello: { title: 'Ohh so you wanna focus fr...', sub: "fine. i'll watch. quietly. mostly.", cta: 'ok' },
  goals: {
    chip: 'what are we doing this for? pick 1 or 2.', refusal: '1 or 2. i said 1 or 2.',
    title: 'goals', winLabel: 'win goal', hoursTarget: '{h} hours · no deadline', examTarget: '{h} hours by {date}',
    progress: '{done} of {target} hours done', daysLeft: ' · {d} days left', dayLeft: ' · 1 day left',
    lastDay: ' · last day', datePassed: ' · date passed', tracking: 'tracking, no target',
    change: 'change goals', setNext: 'set the next one', wonNote: 'done. you won this one.', clio: 'clio',
    daily: 'daily goal', dailyValue: '{v} min a day',
  },
  win: { title: 'what counts as winning?', sub: 'pick one. you can change it later.', hours: 'hours', exam: 'exam date',
         hoursFmt: '{v} hours', examHoursFmt: '{v} hours before then' },
  notify: { title: "i need to ping you when time's up.", sub: "phone's locked, i can't exactly tap your shoulder.",
            allow: 'allow', notNow: 'not now' },
  timer: {
    start: 'start', giveUp: 'give up', skipRest: 'skip rest',
    focusLabel: 'focus · round {n} of {total}', pausedLabel: 'paused · round {n} of {total}',
    restLabel: 'rest · then round {n}', longRestLabel: 'long rest · then round 1',
    longRestLine: "long rest. go touch grass. i'll guard the books.",
    today: '{dur} today', todayZero: 'nothing yet today', streak: ' · {n}-day streak',
  },
  giveUp: { title: 'give up this round?', body: 'the stack falls. no take-backs.', keep: 'keep going', confirm: 'give up' },
  done: { headline: '{mins}. clean.', today: 'today', winGoal: 'win goal', goalProgress: '{done} of {target} hours',
          next: 'next round', doneForNow: 'done for now', clionaLine: 'clio talks back in another app →' },
  left: { headline: '{mins}.', chip: 'left at {time} · {nth} time today', chipFirst: 'left at {time}', goAgain: 'go again',
          excuse: 'it was a call, i swear', excuseNote: 'works once per session',
          gaveUpLine: 'you gave up. at least you were honest about it.' },
  subjects: { title: 'what are you on?', new: '+ new subject', placeholder: 'subject name', use: 'use {name}',
              rename: 'rename', delete: 'delete' },
  menu: { stats: 'stats', goals: 'goals', settings: 'settings', wardrobe: 'wardrobe', clio: 'talk to clio' },
  // Phase 8: `achievements` (17 × title, clean description, spicy or null) and `wardrobe` (locked-prize goals): see src/copy.ts
  stats: { title: 'stats', week: 'week', month: 'month', all: 'all', when: 'when you actually focus',
           longest: 'longest stretch', totalWeek: 'this week', totalMonth: 'this month', totalAll: 'all time',
           bySubject: 'by subject', others: 'others', shelf: 'the shelf', stacksSoFar: '{n} stacks so far',
           peek: 'your {time} self needs a word.', empty: "nothing here yet. that's where you come in.",
           streak: 'streak', freezes: 'freezes held', freezesFmt: '{n} of {max}',
           hours: ['12a', '6a', '12p', '6p'] },
  won: { title: 'you did it.', hours: '{h}h focused',
         stacks: '{n} stacks', bestDay: 'best day: {day}, {dur}', cta: 'set the next one' },
  settings: {
    title: 'settings', timer: 'timer', focusLen: 'focus length', rest: 'rest', longRest: 'long rest',
    longAfter: 'long rest after', dailyGoal: 'daily goal', clio: 'clio', language: "clio's language", clean: 'clean', spicy: 'spicy',
    grace: 'grace before it counts', screen: 'screen', keepAwake: 'keep screen awake while focusing',
    haptics: 'vibration', sounds: 'sounds', theme: 'theme', system: 'system', light: 'light', dark: 'dark',
    notifications: 'notifications', notifOff: 'off',
    data: 'your data', export: 'export', import: 'import',
    dataNote: 'everything stays on this phone. no account, no server.',
    about: 'about', clioRow: 'talk to clio', privacy: 'privacy', version: 'version',
    minFmt: '{v} min', secFmt: '{v} sec', roundsFmt: '{v} rounds',
    replaceTitle: 'replace everything?', replaceBody: "this wipes what's on this phone and loads the file.",
    replace: 'replace', cancel: 'cancel', importFailed: "that file didn't work. nothing changed.",
  },
  a11y: { menu: 'menu', subject: 'subject: {name}', pause: 'pause', resume: 'resume',
          timer: '{label}, {m} minutes {s} seconds left', book: 'book {n} of {total}',
          less: 'less', more: 'more' },
  days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'],
  months: ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'],
};
export const fill = (s: string, v: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => (k in v ? String(v[k]) : `{${k}}`));
```

`src/core/format.ts`: `mmss(s)` → "25:00" (60 min shows "60:00"); `dur(s)` → "52 min" under 1 hour ("0 min" for 0), "1h 05m" otherwise; `mins(n)` → "1 minute", "11 minutes" (digits always, singular at 1); `hour12(h)` → "9 pm", "12 am"; `clock(ms)` → "11:42" (12-hour, no am/pm); `ordinal(n)` → "1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st"; `dmmm(dateStr)` → "12 dec"; `localDay(ms)` → "YYYY-MM-DD".

Copy rules (DESIGN §2.1): all lowercase in source (never lowercased by code; the O1 headline is the signed-off exception). Headlines ≤ 40 characters. Digits for all numbers. No exclamation marks by default, max one per screen. No emoji, hearts or pet names.

## 18.T Tasks copy (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).
New and changed keys (drafts in the app's voice: lowercase, dry, Clio is "it"; Sravan can change any). `subjects` is removed; every user-facing "subject" becomes "task".

**As built (mockup won; `src/copy.ts` is the source):** `tasks` has title, none, pickTitle, manage, newTitle, editTitle, fieldTitle, fieldGoal, fieldRounds, titleCount, placeholder, roundsOne, roundsMany, focusFor, doneToGo, save, delete ('delete'), start, onTimer, doneToday, goalHours, goalSoFar, emptyLine ("no tasks yet. i can't stack books for vibes."), add ('add a task'). Not built (the mockup has none of them): use, the delete confirm keys, groupDone/today/earlier, full, emptyTitle. `done.taskRound` ('· round {done} of {planned}') and `done.taskStruckLine` replace taskLine / taskOne / taskStruck. a11y adds addTask, editTask, startTask, less1, more1. The draft below is kept for history.

```ts
tasks: {
  title: 'tasks', none: 'just focus', pickTitle: 'what are you on?', use: 'use {name}', add: '+ new task',
  manage: 'manage tasks', placeholder: 'what are you doing?', newTitle: 'new task', editTitle: 'edit task',
  goal: 'counts toward', rounds: 'rounds', save: 'save', delete: 'delete task',
  deleteTitle: 'delete this task?', deleteBody: 'its rounds stay in your stats and goals. the task goes.',
  deleteConfirm: 'delete', keep: 'keep it',
  groupDone: 'done', today: 'today', earlier: 'earlier', full: '12 open tasks. finish one first.',
  emptyTitle: 'no tasks yet.', emptyLine: '"just focus" works too. vague, but it works.',
},
menu: { …, tasks: 'tasks' },
done: { …, taskLine: 'task: {done} of {planned} rounds', taskOne: 'task: {title}', taskStruck: 'struck off: {title}' },
stats: { …, byTask: 'by task' },           // replaces bySubject
goals: { …, trackedHours: '{h} hours so far' },
a11y: { …, task: 'task: {name}', dots: '{done} of {planned} rounds done' },  // replaces a11y.subject
```

**Goal deadlines (Sravan, 6 Dec 2026; `src/copy.ts` is the source):** `goals.examTarget` → `goals.byTarget` ('{h} hours by {date}'), `goals.tryAgain` ('try again'); `win.hours` / `win.exam` / `win.sub` → `win.subFor` ('for {goal}. you can change it later.'), `win.noDeadline`, `win.pickDate`, `win.deadline`; `done.goalBy` ('by {date}'), `done.goalNoDeadline`; `tasks.goalHoursBy` ('{done} of {target} h by {date}'), `tasks.goalHoursOpen` ('{done} of {target} h · no deadline'). Clio's lines are unchanged (`goal_missed` reused).
