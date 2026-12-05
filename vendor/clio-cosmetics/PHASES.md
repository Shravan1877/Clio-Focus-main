# PHASES.md — clio-cosmetics build plan

The whole clio-cosmetics kit, split into phases that are built one at a time. Read `CLAUDE.md` first; it has the full rules. This file says **what to build, in what order, and when each phase is done**.

**How to use this file:** tell Claude Code "Run PHASES.md" (or "Continue PHASES.md"). Claude works through the phases in order, **hands-free**, starting from the first one not marked done in the phase log. Sravan doesn't need to approve each phase.

The architecture is decided (`CLAUDE.md`). Claude's job is to build it, not to re-ask about it.

---

## Rules for every phase

### Work hands-free

1. **Don't wait for confirmation between phases.** When a phase passes its checks, commit it, fill in its log line and start the next one straight away.
2. **Make the call yourself on ordinary decisions** (naming inside the code, file structure, small library choices, wording of placeholder text, a motion preset, a sensible default). Follow `CLAUDE.md`, pick the simplest option, and write it in the **Decisions log** at the bottom. Sravan can overrule it later.
3. **Missing input that isn't blocking?** Use a clearly marked placeholder (`TODO(sravan): ...`), add it to the **Waiting on Sravan** list at the bottom, and keep going. For example, missing positions for a few items: build everything, leave those items at 0, 0 and list them.
4. **Checks that need Sravan's eyes** (does an item look right, does a screen feel right) don't block. Verify everything you can yourself (type checks, tests, builds, catalog checks), then add the visual check to the **Review list** and carry on.
5. **Stay inside the phase you're on.** Work for later phases waits until you get there.
6. **Don't break earlier phases.** Everything that worked before must still work after each phase. Run all tests before moving on.
7. **Commit at the end of each phase** with a message like `phase 3: motion presets`.

### Stop and ask only for these

Stop, explain the problem in plain words, and wait for Sravan **only** when:

- **You're truly blocked:** something required is missing and no placeholder can stand in for it (for example, no art files at all, no Supabase project, no GitHub repo, or a missing key or password).
- **It can't be undone or affects real users:** renaming or removing a cosmetic ID or achievement key, changing `PROJECT_NAMESPACE`, deleting or migrating real user data, changing a live Supabase database, publishing to Google Play, or anything that spends money.
- **The docs contradict each other** on something that changes how the product behaves (not just wording), and choosing wrong would mean rebuilding.
- **A security issue:** anything that could expose keys, user data, or let a free user get past the plan gate.

Everything else: decide, log it, keep going.

### Reporting

- At the end of each phase, append a short entry to the phase log (what was built, in one line).
- Talk to Sravan only when you stop (see above) or when you finish the last phase you can do. Then send one short report in plain words: what's done, the **Review list**, the **Waiting on Sravan** list, and the main decisions you made.

---

## Overview

| Phase | What it builds | Sravan sees at the end |
| :-- | :-- | :-- |
| 0 | Repo setup | An empty kit and a preview app that runs on his phone |
| 1 | The catalog | All 46 items loaded, with positions, sizes and hashes |
| 2 | Drawing Clio | Clio wearing any combination, every item lined up |
| 3 | Motion | Clio bobbing, moving items moving, backgrounds looping |
| 4 | Phone storage | Owned items and equipped look saved, surviving restarts |
| 5 | Unlocking | Reporting an achievement grants the right item, once |
| 6 | Online art | New items download from Supabase Storage, work offline after |
| 7 | Screens | The wardrobe and the unlock reveal |
| 8 | Release v1 + Cliocus | The kit installed and working inside Cliocus |
| 9 | Sync | Paid users' items match across apps |
| 10 | Chat | The chat app shows Clio and plays reveals for server grants |

Phases 0 to 8 are everything the first launch (Cliocus) needs. Phases 9 and 10 come after.

---

## Phase 0 — Repo setup

**Goal:** a working, empty package and a way to see it on a phone.

**Build:**
- An Expo + TypeScript package named `clio-cosmetics`, with the folder layout from `CLAUDE.md` section 3.
- A small preview app inside the repo (`dev/`) that installs the package locally and runs on Android with Expo Go or a dev build. This is where every later phase is checked by eye.
- Install the dependencies listed in `CLAUDE.md` section 2.
- `src/index.ts` exporting nothing yet.
- `src/constants.ts` with `PROJECT_NAMESPACE`: generate one UUID now. It never changes after this.
- A README with how to run the preview app.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking):
- React Native with Expo (decided in `CLAUDE.md`; build with it).
- The GitHub repo created (or permission to create it).

**Done when:** the package type-checks, and the preview app builds and starts. Add "open the preview app on your phone" to the Review list.

---

## Phase 1 — The catalog

**Goal:** the kit knows every cosmetic, where it goes and how big it is.

**Build:**
- TypeScript types for the catalog and an item (fields from `CLAUDE.md` section 4.2).
- Copy the art into the repo: starter items into `assets/bundled/`, everything else into a local `art/` folder (uploaded to the internet in phase 6).
- Add `x`, `y` (and `back_x`, `back_y`) to every item in `catalog.json`, copied from Sravan's `Cosmetics-Positions.md`.
- `scripts/build-catalog.ts`: reads each SVG's size into `w`, `h`, writes each file's SHA-256 into `hash`, and checks the catalog:
  - every `id` is unique and every `unlock` key is unique
  - every `file` and `back_file` exists
  - every non-background item has `x` and `y`
  - IDs follow the naming rules
  - it fails loudly if anything is wrong
- `src/catalog/`: load the bundled `assets/catalog.json`, validate it, and look items up by id, by slot and by unlock key.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking):
- The final filled-in `Cosmetics-Positions.md`.
- All art files (SVGs and background Lottie files).
- Whether the angles noted on some headwear are baked into the SVGs.

**Done when:** `build-catalog` runs with no errors, all 46 items have positions, sizes and hashes, and the preview app lists all 46 item names.

---

## Phase 2 — Drawing Clio

**Goal:** `<Clio />` draws Clio wearing any set of items, lined up exactly as in Figma.

**Build:**
- `<Clio size loadout />` in `src/render/`, stacking layers in `catalog.layer_order` (section 5 of `CLAUDE.md`).
- Placement math from section 5.3, scaled to any size.
- Back files drawn on the `back` layer, behind Clio.
- Background Lottie at the bottom, "cover" fill.
- Missing art draws nothing and never crashes.
- `dev/Playground.tsx`: Clio in the middle, a row of buttons per slot to cycle through every item, and a size switcher (small, medium, large).

**Inputs from Sravan:** none.

**Done when:** the playground cycles through every item at every size with no errors. Add "check every item sits where it was placed in Figma" to the Review list.

---

## Phase 3 — Motion

**Goal:** Clio feels alive without heavy animation.

**Build:**
- Idle motion on the container holding Clio and her worn items: a slow bob and slight squash. Background and pet stay outside it.
- Motion presets with Reanimated: `bob`, `wobble`, `shift`, `orbit`.
- Apply each `code_loop` item's `motion_preset` (default `bob`).
- A `still` prop on `<Clio />` that turns all motion off (for profile cards and screenshots).
- Pause all motion and the background Lottie when the screen isn't visible.
- A motion toggle in the playground.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking): which preset each moving item gets (trophy, ice block, cactus, failed clone, Pet Rock, orbiting moons, banana, ascended form, gold robe). If not decided, Claude picks one per item and logs it.

**Done when:** every preset runs in the playground, motion pauses off-screen, and `still` turns it off. Add "check motion is smooth and calm on a cheap Android phone" to the Review list.

---

## Phase 4 — Phone storage

**Goal:** owned items and the equipped look are saved on the phone and survive restarts.

**Build:**
- SQLite tables from `CLAUDE.md` section 7, with every record rule from `SYNC-SPEC.md` section 2 (ids, `dirty`, `deleted_at`, `device_id`, UTC plus local date).
- `schema_version` and a small migration runner.
- First run: create `device_id`, grant all 7 starter items (`source: starter`), equip `default_loadout` (Sea Bed).
- Equip and unequip that save immediately. Background can't be empty.
- Deterministic ids for grants and achievements (UUIDv5 with `PROJECT_NAMESPACE`).
- Unit tests: first run, repeat first run (no duplicates), equip, restart.

**Inputs from Sravan:** none.

**Done when:** tests pass, including equipped items surviving a full restart.

---

## Phase 5 — Unlocking

**Goal:** an app reports an achievement and the right item is granted, once.

**Build:**
- `reportAchievement(key, { title, description })` following `CLAUDE.md` section 8.
- Rules: save the achievement record, find the item by `unlock`, grant once ever, respect `tier_required`, keep achievements that have no item yet.
- A queue of grants not yet shown to the user (used by the reveal in phase 7).
- `useCosmetics()` with `owned`, `loadout`, `equip`, `catalog`.
- Unit tests: grant, repeat grant (nothing happens), unknown key, item above the user's plan, two achievements at once.
- In the playground: a list of every achievement key with a "fire" button.

**Inputs from Sravan:** none.

**Done when:** firing `cliocus_streak_7` gives the cardboard knight armor once, firing it again does nothing, and all tests pass.

---

## Phase 6 — Online art (built, but NOT used by Cliocus v1)

> **Decision 1 Dec 2026:** v1 is fully offline. Cliocus bundles every cosmetic and makes no network calls. Keep this phase's code (the online catalog is for v2); don't remove it. `storageBaseUrl` must be optional: if it's missing, the kit never touches the network.

**Goal:** non-starter items live online, download when needed, and work offline afterwards.

**Build:**
- `scripts/upload-assets.ts`: uploads `catalog.json` and the non-bundled art to Supabase Storage.
- `initCosmetics({ app, storageBaseUrl })`: fetch the remote catalog when online, keep it if its `catalog_version` is higher.
- Download art for owned items that aren't cached, check SHA-256, store in the app's document folder, retry failures later.
- Offline: use cached art; owned items without art draw nothing until downloaded.
- Never drop an owned item whose ID the current catalog doesn't know. Keep it hidden until the catalog updates.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking):
- The Supabase project and a public Storage bucket (name to confirm, e.g. `cosmetics`).
- The upload key, kept out of the repo (in a local `.env`).

**Done when:** a new test item added only to the online catalog appears in the preview app with no app rebuild, and still shows with airplane mode on after the first download.

---

## Phase 7 — Screens

**Goal:** the wardrobe and the unlock reveal, in Clio's brand.

**Build:**
- `src/theme/`: brand colours, fonts, 4px tinted button shadows, light and dark mode (`CLAUDE.md` section 10.3).
- `<Wardrobe onClose />`: big Clio on top, tabs per slot, tap to equip, tap again to take off, locked items as silhouettes with the goal text and a progress bar when the app provides one.
- `<UnlockReveal />` inside `<CosmeticsProvider>`: plays once per new grant, one after another, with "Equip" and "Later".
- Keep motion slow and calm.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking):
- None required: the app passes the goal text and progress numbers. Claude picks the layout and logs it.
- Any design for these screens, if he has one. Otherwise Claude follows the brand rules and logs its choices.

**Done when:** firing achievements in the playground plays the reveals in order, and every owned item can be equipped from the wardrobe. Add "check the wardrobe and reveal look right" to the Review list.

---

## Phase 8 — Release v1 and plug into Cliocus

**Goal:** the kit ships inside Cliocus.

**Build:**
- **Offline mode (decision 1 Dec 2026):** `initCosmetics({ app })` with no `storageBaseUrl` = zero network. Add a build option (e.g. `npm run bundle-all`) that bundles every catalog item's art (all 46) into the package so no download is ever needed. Items still unlock only by achievements; only the starter pack is owned from the start. Test: airplane mode from first launch, every item draws.
- Finish the public API exactly as in `CLAUDE.md` section 9; nothing else exported. `syncNow()` stays exported as a no-op until v2.
- An integration guide in the README: the ~5 lines an app needs, and how to report achievements.
- Tag `v1.0.0`.
- In the Cliocus repo: install `clio-cosmetics#v1.0.0`, add `initCosmetics` and the provider, put `<Clio />` where Clio appears, add the wardrobe button, and report every Cliocus achievement key from `Cliocus-Gamification.md` (Cliocus decides when each is earned).

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking):
- The Cliocus repo, and where Clio appears in its screens.
- None more: if Cliocus has no achievement logic yet, Claude writes it from `Cliocus-Gamification.md`, using the proposed rules for anything marked OPEN, and logs each choice.

**Done when:** in Cliocus, hitting the daily goal for the first time plays the reveal for the participation trophy, and the trophy shows in the wardrobe.

**This is the finish line for the first launch.**

---

## Phase 9 — Sync for paid users (POSTPONED TO V2 — do not build now)

> **Decision 1 Dec 2026:** v1 is fully offline, no sync. Skip this phase. Keep the record rules (events not totals, deterministic ids, `dirty` flag, `deleted_at`) so sync can be added later.

**Goal:** a paid user's items and look match across every app.

**First, outside this repo (backend / Supabase):** the tables, row-level security, entitlements and the RevenueCat webhook from `SYNC-SPEC.md` section 3. The kit's sync can't be tested until these exist.

**Build in the kit (`SYNC-SPEC.md` section 4):**
- Runs only when signed in and the plan is active. Asks the server for the scope (`cosmetics` or `all`).
- Push `dirty` records in batches; pull everything newer than the saved cursor.
- Merge: owned items are a union and never removed; equipped look is newest-wins, ties by `device_id`.
- First sync after sign-in (backfill). Data outside the plan's scope stays `dirty` for a later upgrade.
- On `403 sync_not_allowed`: pause, keep working offline, delete nothing, resume on renewal.
- Different account on a phone already attached: ask, never re-attach silently.
- `syncNow()`.
- Tests: the release checklist in `SYNC-SPEC.md` section 7, wherever the kit is involved.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking): the backend part done, and the decisions marked ASSUMPTION in `SYNC-SPEC.md`.

**Done when:** an item earned in Cliocus on one phone shows up in the chat app on another phone for a paid user, and nothing ever disappears.

---

## Phase 10 — Chat app (POSTPONED TO V2 — needs sync; do not build now)

**Goal:** the chat app uses the kit, and chat achievements reach users.

**Build:**
- Backend (chat backend repo): detect chat achievements from stored messages and write the grant into `cosmetic_inventory`.
- Kit: grants pulled from the server join the reveal queue, so they play the same reveal.
- Chat frontend: install the kit, add `<Clio />` and the wardrobe.

**Inputs from Sravan** (if missing, follow the hands-free rules: placeholder unless truly blocking): the open counting rules in `clio-chat-gamification.md` section 7 (what counts as a day, spam limits, when a mode counts as used).

**Done when:** a user hitting 50 messages sees the "PENDING" name tag reveal in the chat app.

---

## Waiting on Sravan

Inputs that are missing but didn't block work. Claude adds to this list; Sravan clears items by providing them.

| Phase | What's needed | Placeholder used |
| :-- | :-- | :-- |
| 0 | The GitHub repo (or permission to create it) | Local git repo only; nothing pushed |
| 1 | `outfit_tiny_tie.svg` | Listed in `PENDING_ART` in `scripts/build-catalog.ts`; `w`, `h`, `hash` stay null and the tie draws nothing |
| 1 | The three back parts: `headwear_cone_of_shame_back.svg`, `outfit_ascended_form_back.svg`, `prop_orbiting_moons_back.svg`, and their x, y in `Cosmetics-Positions.md` | Same `PENDING_ART` list; `back_x`, `back_y` stay null and nothing is drawn behind Clio for them |
| 1 | Clio's base art as `art/base/clio_base.svg` (350 × 328, drawn at 175, 230) | None in the folder. The kit picks the file up automatically when it's added; until then a placeholder blob is drawn (phase 2) |
| 2 | Re-measure `outfit_ascended_form` in `Cosmetics-Positions.md`. It says x 484, y 355, but its art is 485 × 356, so it runs off the canvas to x 969. It looks like the width and height went into the x and y columns | Drawn exactly as the sheet says (mostly off-screen) until fixed |
| 1 | Are the angles noted on some headwear rows ("angle if needed is 25 degrees") baked into the SVGs? | Assumed baked in, so no `rotation` is set. If not, add `"rotation": 25` (etc.) to those items |

## Review list

Things only Sravan can judge by looking. They never block progress.

| Phase | What to check | Where |
| :-- | :-- | :-- |
| 0 | Open the preview app on your phone (Expo Go, scan the QR code) | `npm run dev`, see README |
| 1 | The Catalog tab lists all 46 items with their sizes and positions | Preview app → Catalog |
| 2 | Check every item sits where it was placed in Figma, at all three sizes. (The orange blob is a placeholder for Clio's base until `clio_base.svg` exists, so judge items against your Figma frame, not the blob) | Preview app → Playground |
| 3 | Check motion is smooth and calm on a cheap Android phone: Clio's bob and squash, each moving item's preset, the background loop. Toggle "Motion off" to see everything stop | Preview app → Playground |
| 3 | Do the preset choices feel right? Trophy, ice block, cactus, failed clone: wobble. Pet Rock: shift. Orbiting moons: orbit. Banana, Ascended Form, Gold Robe: bob. (Change any in `catalog.json` → `motion_preset`, then run `npm run build-catalog`) | Preview app → Playground |
| 5 | Fire `cliocus_streak_7`: the Cardboard Knight Armor appears under My items and one reveal waits; fire it again: "nothing (already own…)". Tap an item to wear it on Clio, close and reopen the app: the look is still on. "Wipe local data" starts over from first run | Preview app → Achievements |
| 6 | On the phone: Achievements → "Test catalog" → the catalog shows v5 and the key `cliocus_test_remote` appears. Fire it: the teal Test Star shows on Clio (it was downloaded, not built in). Turn on airplane mode, close and reopen the app, switch to "Test catalog" again: the star is still there | Preview app → Achievements |
| 7 | Check the wardrobe and reveal look right, in light and dark mode: Wardrobe tab → "Open wardrobe" (tabs, tiles, silhouettes, goal text and progress bars for the four demo Cliocus goals). Then fire two keys in Achievements: two reveals play one after another; try "Equip" and "Later" | Preview app → Wardrobe, Achievements |
| 7 | Is the reveal slow and calm enough for screen recording? (fade-in plus a 0.9 s rise; Clio keeps bobbing) | Preview app → Achievements |
| 2 | The biggest SVGs (Banana Sidekick 700 KB, Failed Clone 465 KB, Ascended Form 396 KB) may draw slowly on a cheap phone. If they lag, simplify them in Figma | Preview app → Playground |

## Decisions log

Every ordinary decision Claude made on its own. Sravan can overrule any of them.

| Phase | Decision | Why |
| :-- | :-- | :-- |
| 0 | Expo SDK 58 (React Native 0.88, React 19.3), TypeScript 6. Library versions picked by `expo install` | Latest SDK; `expo install` guarantees versions that work together |
| 0 | React, React Native, the Expo libraries, SVG, Lottie, Reanimated (+ worklets) and Supabase are peer dependencies of the kit; only `uuid` is a real dependency | The app must own one copy of each native library; Supabase is optional (only signed-in users) |
| 0 | The preview app reaches the kit through Metro and TypeScript paths (`clio-cosmetics` → `../src`), not an `npm install ../` link | The npm link made Expo see two copies of every native module (expo-doctor failed); this way there's one copy and kit edits show instantly |
| 0 | `PROJECT_NAMESPACE` = `d46e442b-3acd-4314-99c6-6dd48ae54f1b` in `src/constants.ts`. The `project_namespace` TODO note in `catalog.json` is left as is | Generated once as the phase asks. The catalog is reworked in phase 1, so its note is updated there |
| 0 | Local git repo created at the repo root; the template's own git repo inside `dev/` was removed | One repo for the whole kit; PHASES asks for a commit per phase |
| 0 | `.gitattributes` stores art (`.svg`, `.lottie`, `.png`) byte-for-byte, everything else as LF | Windows git would otherwise rewrite line endings in SVGs and their SHA-256 hashes (phase 1) would stop matching |
| 1 | `build-catalog` reads positions from `Cosmetics-Positions.md` on every run, so that sheet is the one place to edit positions | Copying by hand once would let the sheet and the catalog drift apart |
| 1 | Added `back_w`, `back_h` and `back_hash` to items (filled by `build-catalog`) | The back part needs its own size to be drawn and its own hash to be checked after download |
| 1 | Art that isn't made yet (`PENDING_ART` list in the script) is a warning, not an error. Any other missing file fails the build | Lets everything else be built now, while a typo'd or lost file still fails loudly |
| 1 | `build-catalog` raises `catalog_version` and sets `updated` by itself, only when the catalog actually changed | CLAUDE.md asks for a bump on every change; doing it in the script means it's never forgotten |
| 1 | `art/<slot>/` stays the source for all art. `build-catalog` copies the 7 starter files into `assets/bundled/` | One place to drop new art; the bundled copy can't go stale |
| 1 | Backgrounds: the animation JSON is taken out of each `.lottie` at build time and played from that | The `.lottie` files are dotLottie v2 zips; playing plain JSON works in every app with no Metro config change |
| 1 | Starter art is built into a generated module (`src/assets/bundledArt.generated.ts`); the preview app gets all art the same way (`dev/generated/`, not committed) | Apps need no Metro or asset setup to show the starter pack offline |
| 1 | Tests use Node's built-in test runner through `tsx` (`npm test`) | No Jest setup to maintain; the logic under test doesn't touch React Native |
| 2 | SVG art is drawn from its text with `SvgXml`; the layer list is worked out by a plain function (`src/render/layers.ts`) with its own tests | Downloaded art (phase 6) arrives as text too, so one path draws everything; the layer rules can be tested without a phone |
| 2 | Each layer has its own error catcher; a broken file draws nothing instead of crashing the screen | CLAUDE.md 5.4: never block the screen |
| 2 | A back part is skipped until its position is measured | Drawing it at 0, 0 would look broken |
| 2 | Render tests in the preview app (`cd dev && npm test`, Jest with Expo's preset): every item at 120, 220 and 400 px must render with no errors and land at exactly x·k, y·k, w·k, h·k; every SVG must parse | No Android emulator here; this is the closest check to the phone. 180 checks |
| 3 | Motion presets: trophy, ice block, cactus, failed clone → `wobble`; Pet Rock → `shift`; moons → `orbit`; banana, Ascended Form, Gold Robe → `bob` (catalog v4) | Rock and moons are named in CLAUDE.md 5.5; wobble suits things that sway, bob suits things that float. The two outfits only get a gentle bob so they don't slide off Clio |
| 3 | Sizes: idle bob 3 px with a ~1% squash every 3.6 s; bob 4 px / 3 s; wobble 3° / 3.2 s; shift rests, then a 6 px nudge near the end of each 5 s; orbit a small 6 × 3 px circle every 7 s (canvas pixels, scaled with Clio) | "Slow and purposeful"; tests keep every motion small and every loop at least 2.5 s |
| 3 | `orbit` moves the moons in a small circle around their own spot (front and back part together), not a full circle around Clio | Each moons file is one drawing, so sending it around Clio would detach it from its back part |
| 3 | "Screen not visible" = the app is in the background, or the phone's reduce-motion setting is on. Apps that switch screens without unmounting should pass `still` to `<Clio />` on hidden screens | The kit can't see an app's navigation without depending on a navigation library |
| 3 | Clio's squash is anchored at the bottom centre of her base (350, 558 on the canvas) | So she squashes onto the floor rather than shrinking towards the middle |
| 4 | Storage sits behind a small database interface: expo-sqlite on the phone, Node's built-in SQLite in tests. Every call runs one at a time through a queue | The storage rules can be tested for real (including a restart from a file); the queue stops two things at once from mixing inside a transaction |
| 4 | The equipped look is one record per user with a fixed id (UUIDv5 of `loadout`) | Every phone writes the same record, so sync can apply newest-wins to it |
| 4 | Each record stores the app that last wrote it (`app`), and grants and achievements store `local_date` next to the UTC time | SYNC-SPEC section 2 |
| 4 | Every start re-checks the starter pack and grants any starter a newer catalog added; the equipped look is only set the very first time | Running first-run logic every time keeps it simple and can never duplicate (deterministic ids) |
| 4 | A database left at a newer schema by a newer app version is used as it is | Migrations only ever add tables and columns |
| 4 | `device_id` comes from expo-crypto's `randomUUID()` (phase 5 wiring); ids for grants, achievements and the look use `uuid` v5 | uuid's v5 is plain JavaScript and works on the phone; its v4 needs a crypto API the phone may not have |
| 5 | Achievements that couldn't give an item (no item in the catalog yet, or the plan too low) are granted automatically at the next start once they can | CLAUDE.md 8 keeps those achievements; this is what makes keeping them pay off. No double grants: ids are deterministic |
| 5 | The user's plan is stored on the phone (`kv.plan`), `free` until sync (phase 9) sets it | Nothing else knows the plan yet; all items are `free` today |
| 5 | The reveal queue is its own table (`reveal_queue`, schema v2), local to each phone, marked shown rather than removed, and survives restarts | Each phone plays its own reveal (CLAUDE.md 10.2); an unseen reveal shouldn't be lost if the app closes |
| 5 | A badly named key (not `app_rule`) makes `reportAchievement` throw | It's a typo in the app's code; failing loudly catches it in development |
| 5 | A repeated report keeps the first title, description and time | The first time is when it was earned |
| 5 | `useCosmetics().equip` returns nothing (as in CLAUDE.md 9); a refused equip (not owned, wrong slot, empty background) is logged as a warning | Matches the planned API; the wardrobe (phase 7) only offers allowed moves |
| 5 | Items owned but unknown to the catalog are left out of `owned` but kept in storage | CLAUDE.md 6: never drop them; show them once the catalog knows them |
| 5 | The kit's running state lives in `src/runtime/core.ts` (no phone APIs, tested with Node's SQLite); `src/runtime/phone.ts` wires it to expo-sqlite and expo-crypto | The unlock rules are tested end to end, including restarts |
| 6 | Storage layout: bucket `cosmetics`, live files in `v1/` (art and `catalog.json`, flat). Apps pass `storageBaseUrl = https://lxaxazeobyszbrsfssrl.supabase.co/storage/v1/object/public/cosmetics/v1` | CLAUDE.md suggested `cosmetics` and `v1/<file>`; the bucket was made with that name |
| 6 | A separate `test/` folder holds the same catalog one version higher plus an online-only test item (`prop_test_star`, key `cliocus_test_remote`). It's never in the live `v1/` catalog | Lets "new item with no rebuild" be checked without adding a fake item to the live catalog (ids are never reused) |
| 6 | The secret key lives only in `.env` (git-ignored) and is read only by `scripts/upload-assets.ts`. The kit and apps use the public URL only | Keys never ship in an app |
| 6 | Art is cached in the app's document folder under `<sha256>-<file>`; downloads use `?v=<hash>` in the URL | A changed file gets a new cache name and URL, so no stale copy is ever used |
| 6 | Downloaded backgrounds are unzipped on the phone with `fflate` (small, plain JavaScript) | The `.lottie` file itself is what the hash covers; no native zip library needed |
| 6 | Only art for owned items is downloaded. The live catalog is checked at start, after each grant and when the app returns to the foreground (at most once a minute); each check also retries failed downloads | CLAUDE.md 6; keeps data use small |
| 6 | A live catalog that's broken (fails validation) or not newer than the one in use is ignored. A newer one is saved on the phone and used offline afterwards; it can add starter items, which are granted | Never adopt a bad catalog; old phones keep working |
| 6 | `npm run check-online` runs the kit against the uploaded files from this computer and checks every download's hash | A quick way to confirm an upload worked |
| 7 | `<Wardrobe>` takes an optional `goals` prop (by achievement key: `text`, and `current`/`target` for a progress bar). Without one, a locked item says "Earn it in Cliocus" / "Earn it in Clio chat" | PHASES says the app passes goal text and progress; this is the smallest addition to the section 9 API that allows it |
| 7 | Wardrobe layout: title and close button, big Clio (up to 300 px) on a card, slot tabs with owned/total counts, 3-column grid. Owned first, then locked. Worn item: teal border and ✓. Locked: silhouette, real name, lock badge, goal, progress bar | CLAUDE.md 10.1; no design was given |
| 7 | Locked items are silhouettes of their real art (every colour replaced with one flat tone). Opening a wardrobe tab downloads that tab's art if needed, so locked items show their real shape | "Show the prize first"; at most ~2.7 MB once, then cached |
| 7 | Reveal: a centred card over a dimmed app with "New for Clio · rarity", Clio wearing the new item, the app's title and description, the item name, "Later" and "Equip". Fades and rises over 0.9 s. A reveal waits until its art is on the phone | CLAUDE.md 10.2; never show Clio with a missing item at the big moment |
| 7 | Display font Outfit ExtraBold from `@expo-google-fonts/outfit` (only the 800 weight is bundled), loaded by `CosmeticsProvider`; system bold until it loads | Brand rule; Instrument Serif was the other allowed choice |
| 7 | Buttons have a hard 4px shadow drawn as a second layer (orange → dark orange; secondary → teal shadow) and sink onto it when pressed | Android can't draw hard shadows with the shadow props |
| 7 | Dark mode follows the phone's setting (midnight blue `#141B33`, same orange and teal) | CLAUDE.md 10.3 |
| 1 | Validation also checks: id starts with its slot, `file` = id + extension, `back_file` = id + `_back.svg`, starters are bundled, the default loadout uses a starter background | These follow from CLAUDE.md section 4 and catch typos early |

## Phase log

Fill in one line when a phase is done.

| Phase | Done on | Version / commit | Notes |
| :-- | :-- | :-- | :-- |
| 0 | 2026-12-01 | `phase 0: repo setup` | Empty kit package, folder layout, `PROJECT_NAMESPACE`, preview app in `dev/`. Kit and preview type-check, expo-doctor passes, Android bundle builds and the dev server starts |
| 1 | 2026-12-01 | `phase 1: the catalog` | Catalog types, validator and lookups; `build-catalog` fills positions, sizes and hashes (catalog v3). 46 items, 45 with art (tie pending). 12 tests pass. Preview app lists all 46 |
| 2 | 2026-12-01 | `phase 2: drawing Clio` | `<Clio size loadout />` stacks layers from `layer_order`, scaled placement, back layer, Lottie background with cover fill, missing art draws nothing. Playground with per-slot cycling and S/M/L sizes. 17 kit tests + 180 render checks pass |
| 3 | 2026-12-01 | `phase 3: motion` | Idle bob and squash on Clio and worn items (background and pet outside), presets bob/wobble/shift/orbit on `code_loop` items and their back parts, `still` prop, pause in background / reduce motion, background Lottie pauses too. Playground motion toggle. 21 kit tests + 183 render checks pass |
| 4 | 2026-12-01 | `phase 4: phone storage` | SQLite tables with every SYNC-SPEC record rule, `schema_version` + migration runner, first run (device id, 7 starters, Sea Bed), equip/unequip saved at once, deterministic ids. 33 tests pass, including restart from a file |
| 5 | 2026-12-01 | `phase 5: unlocking` | `reportAchievement` (save achievement, find item, grant once, respect tier, keep itemless achievements), reveal queue, `initCosmetics`, `useCosmetics`, `<Clio />` wears the saved look. Achievements tab fires every key. 44 kit tests + 184 render checks pass; `cliocus_streak_7` grants the knight armor once |
| 6 | 2026-12-01 | `phase 6: online art` | `upload-assets` (38 art files + catalog v4 to `cosmetics/v1`, test folder with an online-only item), live catalog adopted when newer, owned art downloaded with SHA-256 checks and cached for offline, unknown owned items kept hidden. 53 kit tests pass; `check-online` passes against the real bucket for both folders |
| 7 | 2026-12-01 | `phase 7: screens` | Theme (brand colours, light/dark, Outfit ExtraBold, hard-shadow buttons), `<Wardrobe onClose goals?>` with silhouettes, goals and progress, `<CosmeticsProvider>` hosting `<UnlockReveal>` (one at a time, in order, Equip/Later). 55 kit tests + 191 render tests pass, including every owned item equipped from the wardrobe and reveals in order |
| 8 | | | |
| 9 | | | |
| 10 | | | |
