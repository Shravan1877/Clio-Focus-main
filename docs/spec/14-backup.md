# Cliocus spec · part 14 · backup

## 14. Backup (`src/db/backup.ts`)

- Android Auto Backup: `app.json` → `android.allowBackup: true`. No code.
- `exportAll()`: JSON `{ app: APP_NAME, version: 2, exportedAt, subjects, sessions, leaves, goals, settings, streak_events, achievements }` (not bags, not timer_state). Write to `new File(Paths.cache, EXPORT_PREFIX + localDay(now) + '.json')` (e.g. `cliocus-export-2026-12-05.json`) with expo-file-system, then `Sharing.shareAsync(file.uri, { mimeType: 'application/json' })`.
- Import is two steps (DESIGN §11.2 P1: file picker, then the confirm step): `readImportFile()` picks and checks the file (pure checks in `src/core/backup.ts`), P1 shows the confirm sheet, then `importAll(data)` replaces.
- `importAll()`: `DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true })` → read the file text → parse → check `version` is 1 or 2 and the arrays exist (a version 1 file has no `streak_events` / `achievements`; they import empty) → in one transaction delete those tables' rows and insert the imported rows (keep ids) → reset `timer_state` to `initialState` → reload stores. On any failure, change nothing and return an error string from `copy.ts`.
- The confirm step is a `Sheet` with title "replace everything?", body "this wipes what's on this phone and loads the file.", primary "replace", quiet link "cancel".
