# Cliocus spec · part 15 · notifications

## 15. Notifications (`src/services/notifications.ts`)

Setup (in `_layout.tsx`):
- `Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: false, shouldSetBadge: false }) })` (app open = no banners).
- `Notifications.setNotificationChannelAsync(NOTIF_CHANNEL, { name: 'timer', importance: Notifications.AndroidImportance.HIGH })`.

`syncNotifications(t, now)` runs after every store action (so opening the app cancels everything pending):
1. `cancelAllScheduledNotificationsAsync()`.
2. If `t.leftAt !== null`: schedule one `nudge` line at `max(t.leftAt + graceS * 1000, now + 1000)` (when grace runs out).
3. Else if focus and running: schedule `notif_rest` at `phaseEndAt(t)`, and `notif_back` at `phaseEndAt(t) + (nextRestIsLong ? longRestMin : restMin) * 60_000`.
4. Else if rest/long_rest and running: schedule `notif_back` at `phaseEndAt(t)`.

At most one pending notification per type. Each: `scheduleNotificationAsync({ content: { title: APP_NAME, body: line }, trigger: { type: SchedulableTriggerInputTypes.DATE, date: new Date(ms), channelId: NOTIF_CHANNEL } })`. Lines are always picked with `language: 'clean'`, even with spicy on. Never the streak, never marketing. The system default sound.

Permission: asked only on O4 (`requestPermissionsAsync`). If not granted, P1's screen group shows a "notifications · off" row that opens the app's Android notification settings.

Known limit: without the exact-alarm permission, Android may deliver these a little late when the phone is dozing. Measure it at the Phase 2 manual check. Don't add permissions to fix it unless Sravan says so.
