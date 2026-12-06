# Cliocus spec · part 14 · backup

## 14. Backup (`src/db/backup.ts`)

- Android Auto Backup: `app.json` → `android.allowBackup: true`. No code.
- `exportAll()`: JSON `{ app: APP_NAME, version: 2, exportedAt, subjects, sessions, leaves, goals, settings, streak_events, achievements }` (not bags, not timer_state). Write to `new File(Paths.cache, EXPORT_PREFIX + localDay(now) + '.json')` (e.g. `cliocus-export-2026-12-05.json`) with expo-file-system, then `Sharing.shareAsync(file.uri, { mimeType: 'application/json' })`.
- Import is two steps (DESIGN §11.2 P1: file picker, then the confirm step): `readImportFile()` picks and checks the file (pure checks in `src/core/backup.ts`), P1 shows the confirm sheet, then `importAll(data)` replaces.
- `importAll()`: `DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })` → read the file text → parse → check `version` is 1 or 2 and the arrays exist (a version 1 file has no `streak_events` / `achievements`; they import empty) → in one transaction delete those tables' rows and insert the imported rows (keep ids) → reset `timer_state` to `initialState` → reload stores. On any failure, change nothing and return an error string from `copy.ts`.
- The confirm step is a `Sheet` with title "replace everything?", body "this wipes what's on this phone and loads the file.", primary "replace", quiet link "cancel".

## 14.T Backup version 3 (v1.1)

> **v1.1 · Phase 10 (tasks).** Not built until Phase 10 (`docs/phases/phase-10.md`). Until then everything above is what ships. Decisions: Sravan, 6 Dec 2026 (PHASES.md Decisions log).

- Export `version: 3` with `tasks` (every row, deleted included) in place of `subjects`; sessions carry `task_id`.
- Import accepts 1, 2 and 3. Versions 1 and 2: `subjects` become `tasks` (`name` → `title`, `goal_kind` NULL, `rounds_planned` NULL, `rounds_done` 0, `done_at` NULL, `updated_at` = `created_at`, `deleted_at` NULL, `device_id` '', `dirty` 1), sessions' `subject_id` → `task_id`, settings `subjectId` → `taskId`. Version 1 still has no streaks or achievements.
- Pure checks in `src/core/backup.ts` learn the v3 columns; tests: a v3 round-trip, a v2 file and a v1 file both import with their subjects as tasks.

## 14.D Backup version 4 (goal deadlines, Sravan 6 Dec 2026; built)

- Export `version: 4`: goals carry `target_hours`, `deadline`, `failed_at` (no `target_kind` / `target_date`).
- Import accepts 1–4. Goals from versions 1–3 become what migration 4 makes of them (`exam_date` → its `target_date` as `deadline`, others none, `failed_at` NULL). Tests: v4 round trip (core and on real SQLite), a v3 file imports as the same rows migration 4 makes of that phone.
