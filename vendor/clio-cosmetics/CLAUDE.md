# CLAUDE.md — clio-cosmetics

This repo is the shared cosmetics kit for every Clio app. Read this file fully before changing anything.

**Owner:** Sravan (solo founder). Explain things to him in plain language, not jargon. Show the result, not a long account of the work.
**Status:** v1, 2026-12-01. Lines marked **CONFIRM** are assumptions that still need a yes from Sravan.

---

## 1. What this repo is

Clio is an orange blob mascot (no mouth, arms or legs). Users dress Clio with cosmetics: headwear, outfits, props, pets and backgrounds. Users earn cosmetics through achievements and streaks in any Clio app, and see the same Clio everywhere.

This repo holds **everything about cosmetics, written once**, so every app gets it by installing one package:

- reading the catalog (the list of every cosmetic)
- the list of items a user owns and has equipped, saved on the phone
- turning an achievement into a cosmetic (the unlock logic)
- drawing Clio with her equipped items
- the wardrobe screen and the unlock reveal pop-up
- downloading and caching cosmetic art
- syncing for paid users (the shared sync module from `SYNC-SPEC.md`)

**Apps contain no cosmetics code of their own.** If you find yourself adding cosmetics logic inside an app, it belongs here instead.

### Who uses this package

| Repo | Uses the kit for |
| :-- | :-- |
| Clio focus timer (Cliocus) | First app to ship. Reports its achievements, shows Clio and the wardrobe |
| Clio chat frontend | Shows Clio and the wardrobe. Chat achievements are granted by the server |
| Clio chat backend | Does not install the kit. Grants chat cosmetics straight into Supabase |
| Glow-up and social workout apps | Later. Not being built now |

iOS comes later from the same React Native code. There is no separate Apple codebase.

---

## 2. Stack

- **React Native with Expo, TypeScript.** Decided; build with it.
- `react-native-svg` for item art.
- `lottie-react-native` for backgrounds (the only Lottie files). If the installed version can't play `.lottie` files, use the dotLottie React Native player instead. Check the current docs before choosing.
- `react-native-reanimated` for code-driven motion (Clio's idle bob, item loops).
- `expo-sqlite` for on-phone storage.
- `expo-file-system` for the art cache, `expo-crypto` for file hashes.
- `uuid` (v5) for deterministic ids.
- Supabase JS client for sync. Sign-in is Clerk, handled by the app, not the kit.
- No new paid services. Keep dependencies few.

---

## 3. Repo layout

```
clio-cosmetics/
  CLAUDE.md
  package.json            ← name: clio-cosmetics
  src/
    index.ts              ← the public API (section 9). Nothing else is exported.
    catalog/              ← loading, validating and updating catalog.json
    store/                ← SQLite tables, records, migrations
    unlock/               ← achievement key → cosmetic grant
    assets/               ← bundled art lookup, downloading, cache, hash checks
    render/               ← <Clio />, layer stacking, motion presets
    ui/                   ← <Wardrobe />, <UnlockReveal />, shared styling
    sync/                 ← push/pull with Supabase (paid users only)
    theme/                ← brand colours, fonts, shadows
  assets/
    bundled/              ← starter-pack art, shipped inside every app
    catalog.json          ← bundled fallback copy of the catalog
  scripts/
    build-catalog.ts      ← fills in sizes and hashes from the art files
    upload-assets.ts      ← uploads non-bundled art + catalog to Supabase Storage
  dev/
    Playground.tsx        ← a screen that shows every item on Clio, for checking art
```

Apps install the package from GitHub, pinned to a tag: `"clio-cosmetics": "github:<owner>/clio-cosmetics#v1.0.0"`. Every code or screen change ships as a new tag. New cosmetics do **not** need a new tag (section 6).

---

## 4. The catalog

`catalog.json` lists every cosmetic. The live copy is in Supabase Storage. A fallback copy is bundled in `assets/catalog.json`. The source of truth while editing is the Cliona project doc `claude/catalog.json`.

### 4.1 Top-level fields

- `catalog_version`: a number. Raise it by 1 on every change.
- `canvas`: `{ "width": 700, "height": 700 }`. Every position is on this canvas.
- `layer_order`: the drawing order, back to front (section 5.2).
- `default_loadout`: what a brand-new user has equipped. Today: `{ "background": "background_seabed" }`.
- `items`: the list of cosmetics.

### 4.2 Item fields

| Field | Meaning |
| :-- | :-- |
| `id` | The cosmetic ID, `slot_name`. Also the file name. |
| `name` | Display name. Can change at any time. |
| `slot` | `headwear`, `outfit`, `prop`, `pet` or `background`. (`expression` exists in `layer_order` but has no items now.) |
| `format` | `svg` for every item except backgrounds. `lottie` for backgrounds only. |
| `file` | The art file, e.g. `headwear_traffic_cone.svg`. |
| `back_file` | Optional second file drawn behind Clio. Only three items have one: `headwear_cone_of_shame`, `outfit_ascended_form`, `prop_orbiting_moons`. |
| `x`, `y` | Top-left of the item on the 700 × 700 canvas, exactly as Figma shows it. **Not yet in the catalog**, see section 13. |
| `back_x`, `back_y` | Same, for the back file. |
| `rotation` | Optional, degrees, default 0. See 5.3. |
| `w`, `h` | Item size on the canvas. **Never typed by hand.** `scripts/build-catalog.ts` reads them from the SVG. |
| `motion` | `none`, `code_loop` (the app animates the SVG) or `lottie_loop` (backgrounds). |
| `motion_preset` | Optional, which code motion to use (section 5.5). Default `bob`. |
| `rarity` | `common`, `rare`, `epic`, `legendary`. |
| `tier_required` | `free`, `base`, `mid`, `top`. Every item today is `free`. |
| `bundled` | `true` = shipped inside every app (the starter pack). |
| `app` | Where it's earned: `cliocus`, `chat`, or `all` for starters. Informational only. |
| `unlock` | The achievement key that grants it, e.g. `cliocus_streak_7`. `null` = owned from the start. |
| `hash` | SHA-256 of the art file. Filled in by `scripts/build-catalog.ts`. |

### 4.3 ID rules (do not break these)

- Cosmetic IDs are `slot_name`: lowercase `a-z`, `0-9`, `_`.
- Achievement keys are `app_rule`: `cliocus_streak_7`, `chat_msgs_50`. The app prefix is required, because both apps have a 7-day streak.
- **An ID never changes once shipped, and is never reused.** IDs are stored on phones and in Supabase. Renaming one orphans users' items. If an item needs a new name, change `name`, not `id`.
- Rarity, tier, app and effort never go into an ID.
- Every item has a unique `id`, and every `unlock` key appears at most once.
- **Never rename or remove an ID without asking Sravan first.**

### 4.4 What's in the catalog today

46 items: 10 headwear, 9 outfits, 18 props, 4 pets, 5 backgrounds.

Starter pack (7, `bundled: true`, `unlock: null`): Traffic Cone, Inside-Out Hoodie, Suspicious Sandwich, Rubber Chicken, Sea Bed (default background), Parking Lot at Dusk, Pet Rock.

The other 39 are earned in Cliocus (`Cliocus-Gamification.md`) and chat (`clio-chat-gamification.md`).

---

## 5. Drawing Clio

### 5.1 The idea

Clio is a stack of transparent layers on one 700 × 700 canvas. **The code never decides where an item goes.** Each item's `x` and `y` come from the catalog, measured by hand in Figma. The code only scales and stacks.

- Clio's base is 350 × 328 at **x 175, y 230**. She never moves on the canvas.
- Backgrounds fill the full 700 × 700 at 0, 0.
- Users never get combinations drawn for them. Swapping a hat replaces one layer and nothing else moves.

### 5.2 Layer order (back to front)

1. `background`
2. `pet`
3. `back` (the `back_file` of any equipped item)
4. `base` (Clio)
5. `outfit`
6. `expression` (empty today)
7. `headwear`
8. `prop`
9. `emote` (empty today)

Read the order from `catalog.layer_order`. Don't hard-code it.

### 5.3 Placing an item

`<Clio size={S} />` draws the canvas at `S × S` on screen. With `k = S / 700`:

```
left   = item.x * k
top    = item.y * k
width  = item.w * k
height = item.h * k
```

- Each layer is absolutely positioned inside one container.
- Rotation should be baked into the SVG when exporting from Figma, so `rotation` stays 0. If an item has a non-zero `rotation`, rotate it around its own centre.
- Backgrounds use "cover" fill when the container isn't square, so they fill the space and trim the edges.

### 5.4 Missing art

If an owned item's art isn't downloaded yet (offline), draw nothing for that layer. Never show a broken image and never block the screen. The art fills in when the download finishes.

### 5.5 Motion

- **Clio's idle motion** (a slow bob and squash) animates the container holding Clio and her worn items, so everything moves together. The background and pet are not in that container.
- **`code_loop` items** get a small preset animation with Reanimated: `bob` (up and down, the default), `wobble` (rotate back and forth), `shift` (a small sideways nudge every few seconds, for the Pet Rock), `orbit` (circle around Clio, for the moons).
- **Backgrounds** play their Lottie on loop.
- Brand rule: motion is slow and purposeful, like notebook pages turning. Nothing pops or flashes.
- Performance: at most one Lottie (the background) plays at once. Pause everything when the screen isn't visible. Keep it smooth on cheap Android phones.

---

## 6. Art files: bundled vs downloaded

- **Bundled** (starter pack): art lives in `assets/bundled/` and ships inside every app. Works with no internet, ever.
- **Everything else**: lives in a public Supabase Storage bucket. **CONFIRM** bucket name, e.g. `cosmetics`, path `v1/<file>`.
- On `initCosmetics()` (if online):
  1. Fetch the remote `catalog.json`. If its `catalog_version` is higher than the saved one, save it.
  2. Download art for items the user owns that aren't cached yet.
  3. Check each file's SHA-256 against `hash`. Throw away mismatches and retry later.
- Cached art lives in the app's document folder and stays usable offline.
- Adding new cosmetics = upload art + new catalog. **No app update needed.**
- **Never delete an owned item because the current catalog doesn't know its ID.** An older app may not know a newer item yet. Keep it, hide it, and show it once the catalog updates.
- Google Play allows downloading art and data, never code. Only data files are ever downloaded.

---

## 7. On-phone storage

Follows `SYNC-SPEC.md` section 2. These rules apply from release 1, so sync can be added later without migrating anyone's data.

- Every record has `id`, `app`, `kind`, `created_at`, `updated_at`, `deleted_at`, `device_id`, `dirty`.
- **Never truly delete rows.** Set `deleted_at`.
- **Store events, not totals.** Each grant is its own record. Never store `count = 10`.
- `device_id` is created once on first run.
- All times are UTC. Each event also stores the user's local date, because "today" follows the user's local midnight.
- Store `schema_version` and ship a small migration runner from release 1.

Kit tables:

| Table | Holds |
| :-- | :-- |
| `cosmetic_grants` | One row per owned item: `cosmetic_id`, `source` (achievement key, `starter`, `server`), `acquired_at` |
| `loadout` | One row: equipped item per slot, `updated_at` |
| `achievements` | One row per achievement earned, with its key |
| `catalog_cache` | The saved catalog and its version |
| `kv` | `device_id`, `schema_version`, sync cursor, sync state |

### Deterministic ids

- Grant id = `UUIDv5(PROJECT_NAMESPACE, "cosmetic:" + cosmetic_id)`
- Achievement id = `UUIDv5(PROJECT_NAMESPACE, "achievement:" + key)`

So the same unlock on two phones becomes one record. `PROJECT_NAMESPACE` is one fixed UUID kept in `src/constants.ts`. **Create it once and never change it.** (**CONFIRM**: not created yet.)

Starter items are granted on first run with `source: starter`, and `default_loadout` is equipped.

---

## 8. Unlocking a cosmetic

**Apps decide when an achievement is earned. The kit decides what it gives.** Only the app knows its own rules (what counts as a streak day, a session, an abandon).

What happens when Cliocus reports `cliocus_streak_7`:

1. Cliocus calls `reportAchievement("cliocus_streak_7", { title, description })`.
2. The kit saves the achievement record (deterministic id, so a repeat does nothing).
3. The kit finds the catalog item whose `unlock` is that key. If none matches, it keeps the achievement and stops (the catalog may not have the item yet).
4. If the user already owns the item, stop. **Each item is granted once, ever.**
5. If the item's `tier_required` is above the user's plan, don't grant it. (All items are `free` today.)
6. Save the grant (`dirty: true`), download its art if needed, and queue the unlock reveal.
7. For paid users, sync pushes the grant to Supabase.

Chat is different: the chat backend detects chat achievements on the server and writes the grant into Supabase `cosmetic_inventory` itself. The chat app pulls it down, and the kit plays the same reveal for any grant it hasn't shown yet.

Unlock wording, titles and descriptions come from the gamification docs and are passed in by the app. The catalog doesn't hold them.

---

## 9. Public API

Keep the API this small. Everything else stays internal.

```ts
// Once, at app start.
initCosmetics(options: {
  app: 'cliocus' | 'chat';
  storageBaseUrl: string;            // public Supabase Storage URL
  supabase?: SupabaseClient;         // only for signed-in users
  getAuthToken?: () => Promise<string | null>;  // Clerk token, if signed in
}): Promise<void>;

// Wrap the app once. Hosts the unlock reveal.
<CosmeticsProvider>{app}</CosmeticsProvider>

// Report an earned achievement.
reportAchievement(key: string, text: { title: string; description: string }): Promise<void>;

// Draw Clio wearing the current loadout (or a given one, e.g. for previews).
<Clio size={number} loadout?={Loadout} still?={boolean} />

// The full wardrobe screen.
<Wardrobe onClose={() => void} />

// For custom UI.
useCosmetics(): {
  owned: CatalogItem[];
  loadout: Loadout;
  equip(slot: Slot, id: string | null): void;
  catalog: CatalogItem[];
};

// Sync (does nothing for free users).
syncNow(): Promise<void>;
```

An app should need about five lines to use the kit: `initCosmetics`, the provider, `<Clio />` where Clio appears, a button that opens `<Wardrobe />`, and `reportAchievement` calls.

---

## 10. Screens

### 10.1 Wardrobe

- Clio large at the top, wearing the current loadout.
- Tabs per slot: Headwear, Outfit, Prop, Pet, Background.
- Owned items can be tapped to equip. Tapping the equipped item takes it off (except background, which always has one).
- **Locked items are shown too**, as a silhouette with the goal and a progress bar where the app provides one ("7 of 10 sessions"). The gamification principle is: show the prize first.
- Equipping saves straight away (newest change wins on sync).

### 10.2 Unlock reveal

- Plays once per new grant, including grants pulled from the server.
- Shows the item on Clio, the achievement title and description, and an "Equip" and a "Later" button.
- Several unlocks at once play one after another, not stacked.
- This is the moment people screen-record, so make it look good, but keep it slow and calm, not flashy.

### 10.3 Brand rules for every screen

- Colours: paper ground `#F5F1E8`, orange `#F5821F`, teal `#39AAAA`. Dark mode is midnight blue with the same teal.
- Display type: Instrument Serif or Outfit ExtraBold. **Fredoka and Baloo are banned.**
- Rounded shapes, almost no sharp corners. Buttons have hard 4px tinted shadows.
- Clio is "it", never "she" or "he". English only.
- Never use "best friend" wording.
- Feud objects never appear as items or decoration: roses, mint, square-framed glasses, wooden water bottles, sticky notes.

---

## 11. Sync (paid users only)

Follows `SYNC-SPEC.md` sections 3 and 4. Summary:

- **Free users never sync and never see sign-in.** Everything stays on the phone.
- Sync runs only when signed in **and** the plan is active. The server says which scope: `cosmetics` (Base) or `all` (Mid, Top).
- Supabase tables for cosmetics: `cosmetic_inventory` (union, never removes an item) and `equipped_loadout` (newest `updated_at` wins, ties broken by `device_id`).
- **Push** every `dirty` record in batches; the server upserts by `id`, so retries never duplicate. **Pull** everything newer than the saved cursor.
- When: on app start, after changes (debounced), and when the app comes back to the foreground.
- **First sync after sign-in (backfill):** push everything the plan allows, then pull. Data the plan doesn't cover stays on the phone, still `dirty`, and uploads if the user later upgrades.
- On `403 sync_not_allowed` after the plan ends: pause sync, keep working offline, delete nothing. Owned premium items stay usable. Resume if the user renews.
- If a different account signs in on a phone already attached to another account, ask whether to start fresh. Never re-attach silently.
- The server enforces the plan with row-level security. Never trust the app alone.

---

## 12. How to work in this repo

- **Work hands-free.** The architecture is decided. Follow `PHASES.md`: build phase after phase without waiting for approval, decide ordinary things yourself and log them in the Decisions log, and use marked placeholders for missing inputs.
- **Stop and ask Sravan only when:** you're truly blocked; the change can't be undone or affects real users (renaming or removing an ID or achievement key, changing `PROJECT_NAMESPACE`, touching real user data or a live database, publishing to Google Play, spending money); the docs contradict each other in a way that changes how the product behaves; or there's a security risk. Changing anything marked locked in `SYNC-SPEC.md` counts as one of these.
- Keep the unlock logic and the merge rules covered by unit tests. They must be correct, because mistakes lose users' items. Screens don't need tests; check them in `dev/Playground.tsx`.
- After any change to art or the catalog, run `scripts/build-catalog.ts`, then check every item in the playground.
- Bump `catalog_version` on every catalog change, and tag a new package version on every code change.
- Small, readable code over clever code. This is maintained by one person.
- When you report back to Sravan: say what changed and what he needs to do, in plain words.

---

## 13. Open items

- **Positions aren't in the catalog yet.** Sravan's filled-in positions sheet (`Cosmetics-Positions.md`) needs its `x`, `y` (and back-part `x`, `y`) copied into `catalog.json`. Some headwear rows note angles ("angle if needed is 25 degrees"); confirm whether rotation is baked into those SVGs.
- **CONFIRM** the Supabase Storage bucket name and path.
- `PROJECT_NAMESPACE` UUID not created yet.
- Whether Parking Lot at Dusk stays as a second free background now that Sea Bed is the default.
- Motion presets per `code_loop` item still need choosing (trophy, ice block, cactus, failed clone, Pet Rock, orbiting moons, banana, the two hero outfits).

## 14. Related docs (in the Cliona project)

- `SYNC-SPEC.md`: accounts, plan gate, sync and the shared cosmetics rules.
- `catalog.json`: the catalog.
- `Basic-Cosmetics.md`: the starter pack.
- `Cliocus-Gamification.md`, `clio-chat-gamification.md`: achievements, prizes and the wording shown to users.
- `Cosmetics-Positions.md`: hand-measured positions.
