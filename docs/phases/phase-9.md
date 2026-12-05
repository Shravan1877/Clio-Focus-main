Read: `docs/spec/14-backup.md`, `docs/spec/16-clio-lines.md`, `docs/spec/19-app-config.md`, `docs/spec/21-update-1-dec-2026.md`

## Phase 9 — Release prep

The agent writes files; Sravan does the Play Console steps.

- [ ] 9.1 `store/privacy.md`: a short privacy policy in plain words: no data collected, no account, nothing about the user leaves the phone except backups to the user's own Google Drive (Android Auto Backup) and files the user exports.
- [ ] 9.2 `store/listing.md`: title `Cliocus: Focus Timer` (30 characters max), short description (≤ 80 chars), full description (≤ 4000 chars) in Clio's voice, all lowercase. Mention: free, no ads, no account, the book stack, the roasts, stats.
- [ ] 9.3 `store/data-safety.md`: answers for Play's Data safety form — no data collected, no data shared. The app is fully offline and makes no network calls; say so plainly.
- [ ] 9.4 `store/content-rating.md`: notes for the rating form (no violence, no gambling; mild language only when the user turns on "spicy").
- [ ] 9.5 `store/release-checklist.md`: production build (`eas build -p android --profile production`), Play Console app creation, target audience 13+, closed test with at least 12 testers opted in for 14 days in a row (recruit about 20), then apply for production.
- [ ] 9.6 Replace the starter line bank with Sravan's final bank if it's in the repo as `content/lines.final.json` (rename it to `lines.en.json`). Run `npm test`.

**Review list (add, don't stop):** Sravan reviews the `store/` files and the final lines. **Stop here:** publishing to Google Play is Sravan's step.
