Read: `docs/spec/02-stack-and-packages.md`, `docs/spec/20-donts.md`, `docs/spec/21-update-1-dec-2026.md`, the cosmetics kit's `CLAUDE.md` section 9 (`CLIONA_MAIN/Clio-Cosmetics/Clio-Cosmetics-Codebase/CLAUDE.md`)

## Phase 8 — Cosmetics kit: wardrobe and unlock reveal

Rules: `docs/spec/21-update-1-dec-2026.md` (21.3), and the kit's own `CLAUDE.md` section 9.

- [ ] 8.1 Install `clio-cosmetics` (GitHub tag if available, otherwise local path). Install the kit's required native dependencies with `npx expo install`. Note in the log that a new dev build is needed, and add "make a new dev build" to the Review list. **Art delivery:** the 24 art files are in `assets/cosmetics/art/` already. The kit's public API has no way to hand it art, and its own `bundle-all` build (kit Phase 8) isn't built yet. Do this: (1) check the kit repo for a working app-filtered bundle step; if there is one, use it with `assets/cosmetics/art` and `docs/cosmetics/catalog.cliocus.json`; (2) if not, make the one-line kit change: export `addArt` from the kit's `src/index.ts`, log it, and in Cliocus add a plain-Node script `scripts/build-cosmetics-art.mjs` (no new packages; port the kit's `scripts/lib/unzip.ts` and `art.ts` for `.lottie` files) that writes `src/cosmetics/cosmeticArt.generated.ts` (SVG text by file name, Lottie JSON by file name) and call `addArt(...)` right after `initCosmetics`. Never download or fetch art.
- [ ] 8.2 `initCosmetics({ app: 'cliocus' })` and `<CosmeticsProvider>` in `_layout.tsx`. **Fully offline (decision 1 Dec 2026):** no `storageBaseUrl`, no Supabase, no network, no sign-in. Only the 24 items in `docs/cosmetics/catalog.cliocus.json` (7 base + 17 prizes) are bundled and shown; chat items are not included. The 7 base items start owned, the 17 prizes unlock by achievements.
- [ ] 8.3 Replace the `// PHASE 8` stub: `onAchievement(key)` calls `reportAchievement(key, { title, description })` with the title and description from `docs/cosmetics/achievements.cliocus.json` (same text as `docs/Cliocus-Gamification.md`), stored in `src/copy.ts`.
- [ ] 8.4 `wardrobe` row in the menu sheet opens the kit's `<Wardrobe />`. Locked items show the goal and progress, using numbers from 7.2 and 7.3.
- [ ] 8.5 Make sure reveals never interrupt a running focus round: queue them and let them play on T4, T5, or the next time the app opens.
- [ ] 8.6 Starter items and the Sea Bed background are owned on a fresh install.
- [ ] 8.7 `npx tsc --noEmit` and `npm test` pass.

**Review list (add, don't stop):** on a fresh install, open the wardrobe (7 starter items, Sea Bed equipped). Hit the daily goal for the first time and watch the participation trophy reveal play after the round. Check the wardrobe and reveal fit Cliocus's look in light and dark mode.
