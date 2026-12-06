// Export and import (CLAUDE.md 14). Android Auto Backup is on in app.json (allowBackup); this is the manual copy.
// Import is two steps (DESIGN §11.2 P1: file picker, then a confirm-replace step): readImportFile() picks and
// checks the file, P1 shows the confirm sheet, importAll() replaces everything in one transaction.
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { APP_NAME, EXPORT_PREFIX } from '../config';
import { copy } from '../copy';
import { BackupRows, buildBackup, parseBackup } from '../core/backup';
import { now } from '../core/debugTime';
import { initialState } from '../core/engine';
import { localDay } from '../core/format';
import { useSettings } from '../store/settings';
import { useTimer } from '../store/timer';
import { readRows, writeRows } from './backupRows';
import { getDb } from './db';
import { getSettings } from './settings';
import { saveTimerState } from './timerState';

// Writes cliocus-export-YYYY-MM-DD.json to the cache and opens the share sheet. Returns false if it couldn't.
export async function exportAll(): Promise<boolean> {
  try {
    const db = await getDb();
    const rows = await readRows(db);
    const at = now();
    const file = new File(Paths.cache, `${EXPORT_PREFIX}${localDay(at)}.json`);
    await file.write(JSON.stringify(buildBackup(APP_NAME, at, rows)));
    if (!(await Sharing.isAvailableAsync())) return false;
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json' });
    return true;
  } catch {
    return false;
  }
}

export type ImportPick = { data: BackupRows } | { error: string } | null; // null = the picker was cancelled

export async function readImportFile(): Promise<ImportPick> {
  try {
    const r = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (r.canceled || !r.assets?.length) return null;
    const data = parseBackup(await new File(r.assets[0].uri).text());
    return data ? { data } : { error: copy.settings.importFailed };
  } catch {
    return { error: copy.settings.importFailed };
  }
}

// Deletes the 7 tables' rows and inserts the file's rows (ids kept) in one transaction, resets the timer and
// reloads the stores. On any failure nothing changes and the error line comes back; null = done.
export async function importAll(data: BackupRows): Promise<string | null> {
  try {
    const db = await getDb();
    await db.withTransactionAsync(async () => {
      await writeRows(db, data);
      await saveTimerState(initialState(await getSettings()));
    });
  } catch {
    return copy.settings.importFailed;
  }
  await useSettings.getState().load();
  await useTimer.getState().hydrate(now());
  return null;
}
