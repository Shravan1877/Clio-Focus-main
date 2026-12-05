Read: `docs/spec/06-ui-components.md`, `docs/spec/14-backup.md`, `docs/spec/15-notifications.md`, `docs/spec/17-screens.md`, `docs/spec/21-update-1-dec-2026.md`

## Phase 6 — Settings and backup

- [ ] 6.1 `src/ui/Toggle.tsx`. Replace the settings stub with P1 (`docs/spec/17-screens.md`). Add the `sounds` Toggle to the screen group, after haptics.
- [ ] 6.2 `src/db/backup.ts` (`docs/spec/14-backup.md`) with the confirm sheet.
- [ ] 6.3 Notifications-off row in P1's screen group (`docs/spec/15-notifications.md` and `docs/spec/17-screens.md`, DESIGN §18) → `Linking.openSettings()`.
- [ ] 6.4 `npx tsc --noEmit` and `npm test` pass.

**Review list (add these, don't stop):**
1. Changing focus length to 30 min changes the next round, not the current one.
2. Spicy language uses spicy lines where they exist.
3. Export, clear app data, finish onboarding, import: all sessions, goals and subjects are back.
4. Turn notifications off in Android settings: the note shows on the timer screen.
