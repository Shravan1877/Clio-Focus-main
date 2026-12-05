# Cliocus spec · part 21 · update 1 dec 2026

## 21. Update · 1 Dec 2026 (read first)

### 21.1 Decided
- **Name:** Cliocus. **Platform:** Android first. `DESIGN.md` is now v2.1 and says so.
- **Design:** `DESIGN.md` v2.1 replaces v1. The old v1 is kept at `design/DESIGN-v1.md` for reference only.
- **Hands-free:** build phase after phase without waiting (see `PHASES.md`).

### 21.2 Clio on the timer: six mood Lotties
- All six files exist in `assets/lottie/`: `clio_neutral`, `clio_focused`, `clio_excited`, `clio_flustered`, `clio_unimpressed`, `clio_peek` (`.lottie`). The PNGs in `assets/clio/` are not used (decision 5 Dec 2026).
- Follow `DESIGN.md` §3 (moods, sizes, framing), §12.3 (ClioStage hover: every Lottie Clio hovers, never mount one outside ClioStage) and §13 (markers, playback rules, crossfades, fallbacks).
- This replaces `docs/spec/07-clio.md`'s PNG registry: every mood maps to its own Lottie, with no PNG fallback (decision 5 Dec 2026). `peek` is new (S1 only).
- Before using a file, check its markers match `DESIGN.md` §13.3. If a marker is missing, use the closest segment (e.g. play the whole file as `loop`), log it, and add it to Waiting on Sravan.
- **Timer screens show the mood Clio without cosmetics.** Cosmetics never sit on the Lottie Clio.

### 21.3 Cosmetics (the clio-cosmetics kit)
- Cosmetics come from the shared kit `clio-cosmetics`. **It is vendored in this repo at `vendor/clio-cosmetics/` (decision 6 Dec 2026)**: a copy of the kit repo's working tree (`CLIONA_MAIN/Clio-Cosmetics/Clio-Cosmetics-Codebase`), with no separate hosting and no GitHub tag. Read `vendor/clio-cosmetics/CLAUDE.md` section 9 for its API. App code only imports it from `clio-cosmetics`; never import from `vendor/` directly.
- `package.json` installs it as `"clio-cosmetics": "file:./vendor/clio-cosmetics"`, and `.npmrc` keeps `install-links=true` (npm copies it into `node_modules` instead of a symlink). **A kit code change means editing `vendor/clio-cosmetics`, deleting `node_modules/clio-cosmetics`, then running `npm install` again** so the copy in `node_modules` is refreshed (npm skips the copy while the kit's version is unchanged). `tsconfig.json` and jest skip `vendor/` (the kit has its own tests and preview app).
- The kit's Clio is **our** Clio: Cliocus passes `addArt({ baseLottie: { json: clio_neutral, frame: first loop frame } })` (the animation in `assets/lottie/clio_neutral.lottie`); item positions are the x/y/w/h in `docs/cosmetics/catalog.cliocus.json`, drawn still in the kit's base box (350 × 328 at 175, 230 on the 700 canvas); the kit's orange placeholder body is gone (Sravan, 6 Dec 2026).
- Where the kit's Clio shows (the dressed-up Clio, a still body that floats with a hover): the **wardrobe**, the **unlock reveal**, and the share card if added later. Its hover should feel like ClioStage's float tier.
- Wardrobe entry point: not in the mockup. Add it to the menu sheet (below stats / goals / settings), styled like the other rows, labelled `wardrobe`. Log it.
- The kit's screens keep the kit's own brand theme unless it clashes badly with Cliocus's paper/night palettes; if it does, pass Cliocus colours through the kit's theme options if it has them, or log it for Sravan.
- **Allowed exceptions to `docs/spec/02-stack-and-packages.md` and `docs/spec/20-donts.md`, for the kit only:** the kit's own dependencies (including Reanimated, which the kit uses) may be installed, and the art for Cliocus's own 24 items is bundled in the app. **Cliocus v1 is fully offline: no network calls, no Supabase, no sync, no account (decision 1 Dec 2026). Sync is v2.** Call `initCosmetics({ app: 'cliocus' })` with no `storageBaseUrl`. Adding the kit needs a new dev build; that's expected.
- **Cliocus-only catalog (decision 1 Dec 2026):** Cliocus ships `docs/cosmetics/catalog.cliocus.json`: **24 items** = 7 free base items (`app: "all"`, no unlock, owned from the start, Sea Bed equipped) + 17 Cliocus prizes (`app: "cliocus"`, each unlocked by one achievement). Chat items are not in Cliocus: don't bundle them, don't show them in the wardrobe. If the kit can only read its own `catalog.json`, build with that catalog filtered to `app` in (`all`, `cliocus`) and log how. IDs, unlock keys and art measurements are never edited by hand. **The art for these 24 items is already in the repo** at `assets/cosmetics/art/<slot>/<file>` (same layout as the kit's `art/`; each file's SHA-256 was checked against the catalog). It is the only cosmetics art Cliocus ships. There are no back layers: `back_file` is null for all 24.

### 21.4 Achievements and streaks
- Source: the Cliona project doc `Cliocus-Gamification.md` (copied to `docs/Cliocus-Gamification.md`). 17 achievements, each awarding one cosmetic, reported to the kit with `reportAchievement(key, { title, description })`. Keys are `cliocus_<rule>` exactly as in the `unlock` fields of `docs/cosmetics/catalog.cliocus.json`. `docs/cosmetics/achievements.cliocus.json` lists each key with its title, trigger, description and prize.
- **Cliocus decides when an achievement is earned** (from its own sessions data); the kit decides the prize.
- **Daily goal (new):** minutes of focus per day. Default 50 min (two 25-min rounds); options 25 / 50 / 75 / 100 / 150 min. Onboarding stays as designed (no new step); the default applies until the user changes it on G1 (goals) or P1 (settings). Hitting it counts the day.
- **Streak:** consecutive local days on which the daily goal was hit. "Today" uses the phone's local midnight.
- **Streak freeze (use the doc's proposed rule):** 1 freeze earned per completed 7-day streak, hold at most 2, never bought, used automatically on a missed day.
- **Open numbers, decided for now:** *Rest in Pieces* fires when a streak of 8+ days breaks, once ever. "Abandoned session" = a round that failed after the grace period, or "give up". Minutes and sessions count only completed focus (a failed round's minutes still count toward total hours, as in `DESIGN.md` §1.1). Log these; Sravan can change them.
- **Tone:** `DESIGN.md` says no streak threats or guilt. So: show the streak quietly (a small count on T1 and in S1), never in notifications, never a "you'll lose your streak" warning. Fail achievements are one-time jokes, shown only through the kit's reveal. Clio still roasts the behaviour, never the person.
- Where the streak shows and how: not in the mockup. Design it in the style of the existing chips and stats rows; log it; add to the Review list.
- Store every streak day, freeze use and achievement as its own record (events, not totals), so it can sync later. Follow the kit's record rules.

### 21.5 Sounds (decision 5 Dec 2026)
- Two short sounds, supplied by Sravan, already in the repo: `assets/sounds/pop.wav` (0.56 s, 96 kHz, 24-bit stereo) and `assets/sounds/ching.wav` (2.37 s, 48 kHz, 24-bit stereo). If either fails to load or sounds distorted on the phone, convert it to 16-bit 44.1 kHz WAV, keep the file name, and log it. Package: `expo-audio` (`npx expo install expo-audio`; needs a new dev build). This overrides `DESIGN.md` `docs/spec/14-backup.md`'s old "no sounds" line, which is updated to match.
- **Where they play. Nothing else makes a sound.**

| Moment | Sound |
|---|---|
| O1 (hello) appears for the first time | `pop`, once ever |
| Start pressed (T1 to focus) | `ching` |
| A new book is earned while T2 is on screen | `pop`, as the book's slide-in starts |
| A focus round completes while the app is open (T4 appears) | `ching` |

- **Live only.** Play the book `pop` and the round-end `ching` only when the app is in the foreground and sees it happen in the 1-second tick. Never from `hydrate` or `handleReturn`: if books were earned or the round ended while the phone was locked or the app was away, no sound plays on return (the notification already did its job). If several books land at once, play one `pop`.
- `src/services/sound.ts` exports `pop()` and `ching()`. It loads both files once at app start and replays by seeking to 0. Both are no-ops when `settings.sounds` is false.
- **Never take over the user's music.** Set the audio mode once at start to mix with other audio (no pausing or ducking) and no background playback. Use the type definitions in `node_modules` for the exact option names (rule 6).
- Setting: `sounds` Toggle in P1's screen group, default on, label `sounds`. No volume control; Sravan masters the files.
- Not in scope: a custom notification sound (Android can't change a notification channel's sound after it is created, so that needs a new channel id). Notifications keep the system default sound.
