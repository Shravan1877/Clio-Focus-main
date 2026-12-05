# Cliocus spec · part 03 · repo layout

## 3. Repo layout

```
/
├─ CLAUDE.md  PHASES.md  DESIGN.md
├─ app.json  eas.json  metro.config.js  package.json  tsconfig.json
├─ app/
│  ├─ _layout.tsx            root: fonts, db, hydrate, AppState, notifications, pending-screen router
│  ├─ index.tsx              T1/T2/T3 timer screen
│  ├─ done.tsx               T4 round done
│  ├─ left.tsx               T5 you left (and its gave-up variant)
│  ├─ stats.tsx              S1
│  ├─ goals.tsx              G1
│  ├─ goal-won.tsx           G2
│  ├─ settings.tsx           P1
│  └─ onboarding/
│     ├─ hello.tsx           O1
│     ├─ goals.tsx           O2 (also the goal editor's step 1)
│     ├─ win.tsx             O3 (also the goal editor's step 2)
│     └─ notify.tsx          O4
├─ assets/
│  ├─ clio/clio_*.png          not used by the app (no PNGs, decision 5 Dec 2026)
│  ├─ lottie/clio_<mood>.lottie        the six masters (Sravan)
│  ├─ lottie/json/clio_<mood>.json     the same animations as plain Lottie JSON; this is what the app plays
│  └─ sounds/pop.wav  ching.wav
├─ content/lines.en.json  leave-roasts.en.json
├─ modules/screen-state/     local Expo module (Kotlin)
└─ src/
   ├─ config.ts  theme.ts  copy.ts
   ├─ core/                  pure logic, no React Native imports, fully unit-tested
   │  ├─ engine.ts  books.ts  leave.ts  lines.ts  stats.ts  goals.ts  format.ts  types.ts  debugTime.ts  backup.ts
   │  ├─ streak.ts  achievements.ts  uuid.ts
   │  └─ __tests__/engine.test.ts  books.test.ts  lines.test.ts  roasts.test.ts  stats.test.ts  goals.test.ts  format.test.ts
   │                backup.test.ts  streak.test.ts  achievements.test.ts  uuid.test.ts
   ├─ db/
   │  ├─ db.ts  migrations.ts
   │  └─ sessions.ts  leaves.ts  goals.ts  subjects.ts  settings.ts  bags.ts  timerState.ts  backup.ts  progress.ts
   ├─ store/timer.ts  store/settings.ts  store/progress.ts  store/__tests__/timer.test.ts
   ├─ services/notifications.ts  services/appState.ts  services/haptics.ts  services/sound.ts  services/lineService.ts  services/achievements.ts
   ├─ clio/
   │  ├─ registry.ts  segments.ts (pure)  ClioStage.tsx  ClioAnim.tsx  ClioStill.tsx  useReduceMotion.ts
   │  └─ __tests__/segments.test.ts
   └─ ui/
      ├─ T.tsx  icons.tsx  useClock.ts  AppTopBar.tsx  FadeIn.tsx
      ├─ Screen.tsx  TealScreen.tsx  Button.tsx  QuietLink.tsx  IconButton.tsx  RoundIconButton.tsx
      ├─ Card.tsx  ChoiceCard.tsx  CheckBadge.tsx  IconTile.tsx  InfoChip.tsx  SpeechChip.tsx  SpeechCard.tsx  SubjectChip.tsx
      ├─ ProgressBar.tsx  Segmented.tsx  Field.tsx  Stepper.tsx  SelectRow.tsx  Toggle.tsx  Sheet.tsx  BackHeader.tsx  Onboarding.tsx (OnbTopBar, StepIn)
      ├─ TimerDigits.tsx  TopBar.tsx  BookStack.tsx  MiniStack.tsx  Heatmap.tsx  SubjectBars.tsx  ShelfRow.tsx
      └─ sheets/SubjectSheet.tsx  sheets/MenuSheet.tsx  sheets/GiveUpSheet.tsx
```
