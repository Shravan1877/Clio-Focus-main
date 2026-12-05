Yes install node.js # SYNC-SPEC.md — Accounts, plan gate, sync and shared cosmetics

Applies to: Cliona (chat), Cliocus, Clio glow-up, social workout app, shared cosmetics package.
Status: v1 draft, 2026-11-28. Decisions below were made by the founder; items marked **ASSUMPTION** need a yes/no.

---

## 1. Rules (locked)

1. **Free users are fully offline.** No account, no sign-in, no data leaves the phone.
2. **First-run gate.** The first screen of every free app asks whether the user has a paid plan (**Base, Mid or Top**, see section 1a).
   - **Yes** → show sign-in (Google via Clerk).
   - **No** → never show sign-in. The app runs locally forever. (An "I have a plan now" option in settings can reopen the gate.)
3. **Sign-in alone does not turn sync on. What syncs depends on the plan:** **Base syncs cosmetics only** (inventory and equipped look). **Mid and Top sync everything** (sessions, achievements, progress, cosmetics). This is enforced **on the server**, not just in the app.
4. **Cancel mid-cycle:** the user keeps their plan and its sync until the paid period ends. Sync stops only when a renewal fails or the period ends without renewal.
5. **After sync stops:** nothing is deleted. Every device keeps what it has. The shared cosmetics page stays as it was at the last sync, the same everywhere. Changes made after that stay on that device only.
6. **Upgrade backfill:** a user who used apps free (e.g. glow-up for 10 days) and then buys a plan and signs in gets everything their plan syncs attached to the account automatically, with nothing lost. On Base that is the cosmetics. On Mid or Top it is the full history and achievements too. Data a plan doesn't sync stays on the phone, still marked unsynced, so a later upgrade to Mid uploads it.
7. **Cosmetics are shared across all apps.** A small starter pack is bundled inside each app. Everything else is downloaded from one online catalog.
8. Clio is "it". English only.

---

## 1a. Tiers

| | Free | Base (cheap) | Mid | Top |
| :-- | :-- | :-- | :-- | :-- |
| Clio chat | trial limits | yes, normal limits | higher limits | very high limits |
| Sync across apps | no | **cosmetics only** | **everything** | **everything** |
| Cosmetics | starter pack | starter pack + a Base pack, synced across apps | more, plus tags and extras | most, exclusive items |
| Discord community role | no | no | no | yes |
| Early updates / beta features | no | no | no | yes |

Base is the cheap tier with cosmetics sync only. Mid is the line where all app data syncs. "Full sync" in this spec means **Mid or Top**.

---

## 2. Local data rules (every app, from release 1)

These make sync possible later without migrating users' data.

- Every record has: `id` (UUID), `app` (e.g. `cliocus`), `kind`, `created_at`, `updated_at`, `deleted_at` (null unless deleted), `device_id`, `dirty` (true until pushed).
- **Never delete rows for real.** Set `deleted_at`.
- **Store events, not totals.** Save each session, achievement and cosmetic grant as its own record. Compute "days used", streaks and counts from the records. Never store `total = 10`, because merging devices would double-count or lose data.
- **Deterministic ids for things that must not duplicate:** achievements and cosmetic grants use an id derived from their key (e.g. UUIDv5 of `achievement:first_week`), so the same unlock on two devices becomes one record.
- Store `schema_version` and ship a small migration runner from release 1.
- `device_id` is generated once on first run and stored locally.
- All times UTC. Sync conflict rule: **newest `updated_at` wins per record; ties broken by `device_id`.**

---

## 3. Server (Supabase, same project as Cliona chat)

### 3.1 Tables

- `entitlements` — `user_id` (Clerk id, pk), `plan` (`base` | `mid` | `top`), `sync_scope` (`cosmetics` for base, `all` for mid/top; set by the webhook), `status`, `current_period_end`, `will_renew` (bool), `beta_access` (bool, true for Top), `updated_at`. Base rows unlock chat limits and cosmetics sync, never full sync.
- `sync_records` — `server_seq` (bigserial, for pulling), `id` (uuid, pk), `user_id`, `app`, `kind`, `payload` (jsonb), `created_at`, `updated_at`, `deleted_at`, `device_id`.
- `cosmetic_inventory` — `user_id`, `cosmetic_id`, `acquired_at`, `source`, `deleted_at`; pk (`user_id`, `cosmetic_id`).
- `equipped_loadout` — `user_id` (pk), `slots` (jsonb: hat, clothing, prop, pet…), `updated_at`.
- **Memory card** (Cliona chat): stays in the existing `users.profile_card` column, no new table. Under 250 tokens, sent with every message, changed only when the user says something new and stable or something that conflicts with it. The emotion-bucket memories are removed. Per-thread session memory (thread notes) stays in its existing tables, in the same database.

### 3.2 Gate (the important part)

Only the server talks to the database (the apps never do), so the gate lives in the **server's code**, at the sync endpoints. Row-level security stays on with no policies, as for every other table. Both checks need the signed-in user's own rows and `current_period_end > now()` on their `entitlements` row:

- `cosmetic_inventory` and `equipped_loadout`: allowed when `e.plan in ('base','mid','top')`.
- `sync_records` (sessions, achievements, progress, everything else): allowed only when `e.plan in ('mid','top')`.

If a check fails, the API returns `403 sync_not_allowed` and says which scope was refused. A client that skips the gate screen, or a Base user pushing sessions, is rejected by the server.

### 3.3 Entitlement updates

RevenueCat webhook → Supabase Edge Function → `entitlements`.
- Purchase / renewal → set `current_period_end` to the new expiry.
- **Cancellation (auto-renew off) → set `will_renew = false` only.** Do not touch `current_period_end`. The user stays premium until it passes. This is rule 4.
- Expiration → status expired. Sync stops by itself because `current_period_end` has passed.
- Billing retry / Google Play grace period → keep access while RevenueCat still reports the entitlement active.
- Set the RevenueCat app user id to the Clerk user id right after sign-in, so the webhook can find the account.

---

## 4. Sync protocol (client)

- A shared sync module, used by all apps. It only runs when: signed in AND entitlement is active. The module asks the server for `sync_scope` (`cosmetics` or `all`) and only pushes and pulls the kinds that scope allows.
- **Push:** send all `dirty` records in batches. The server upserts by `id`, applying the newest-wins rule. Retrying a push never creates duplicates.
- **Pull:** ask for everything with `server_seq` greater than the stored cursor, merge locally, advance the cursor.
- **When:** at app start, after the user makes changes (debounced), and when the app returns to the foreground. Offline just leaves records `dirty`.
- **First sync after sign-in (the backfill):** push every local record the scope allows, then pull everything the scope allows. Local rows have no owner until this moment; they get attached to the signed-in user. Records outside the scope stay `dirty` and are uploaded if the user later upgrades to Mid or Top.
- **Merge rules by kind:**
  - events (sessions, achievements, grants): union by id.
  - cosmetic inventory: union, never removes an item.
  - loadout and settings: newest `updated_at` wins.
- **On `403 sync_not_allowed`:** if the period has ended, set local `sync_state = paused`, show a small non-blocking note, keep working offline. If the user renews, sync resumes and pushes everything done in the meantime with the same merge rules. If the plan simply doesn't cover a kind (Base pushing sessions), the module never tries it, so this shouldn't normally happen.
- **Edge case:** if a different account signs in on a device whose data was already attached to another account, do not re-attach it. Ask the user whether to start fresh for the new account. (**ASSUMPTION**: this default is fine.)

---

## 5. Cosmetics catalog

- One versioned `catalog.json` on a public CDN (Supabase Storage or R2). Each item: `id`, `slot`, `file`, `anchor`, `rarity`, `tier_required` (`free` | `base` | `mid` | `top`), `bundled` (bool), `hash`.
- The starter pack is bundled in each app, so the dress-up page works with no internet.
- Other items are downloaded on first use, hash-checked and cached on disk. Cached items stay usable offline.
- Downloading public catalog files needs no account, so free users who happen to be online can fetch free items. **ASSUMPTION**: this fits "free apps are offline", because no account and no user data are involved.
- Ownership: free users own their starter items locally. Premium users' inventory is in `cosmetic_inventory`.
- **Base cosmetics work in every app.** Base users sign in through the gate, and the cosmetics sync gives the same inventory and equipped look everywhere. Their sessions and progress stay on the phone.
- After a lapse: items the user already owns stay equippable, including premium ones. No new premium-only unlocks. (**ASSUMPTION**: matches rule 5.)

---

## 6. Build order

1. Local data layer with the rules in section 2, in Cliocus first. (Ship this before anything else.)
2. `entitlements` table + RevenueCat webhook + the server-side gate.
3. `sync_records` / inventory / loadout tables and the push/pull endpoints.
4. Shared sync module in the cosmetics package.
5. First-run gate screen + sign-in flow in each app.
6. Cosmetics catalog + downloader.
7. Cliona chat: memory card table and updater.

---

## 7. Tests to pass before release

- Free user never sees a sign-in screen.
- Base user signs in, and only cosmetics sync. Sessions and progress stay local and unsynced.
- A Base user pushing sessions directly to the server is rejected.
- A Base user upgrades to Mid: the previously unsynced local data uploads with no duplicates.
- A premium user who signs in on a fresh phone gets their data after the first sync.
- 10 days of free glow-up data + upgrade: all sessions, achievements and cosmetics appear on the account; running the backfill twice makes no duplicates.
- Two phones editing offline then syncing: records from both are present, same-record conflicts resolve to newest.
- Cancel mid-cycle: sync still works until the period end.
- Period end without renewal: server returns 403, the app keeps working, cosmetics page unchanged.
- Resubscribe: sync resumes and nothing is lost.
- A client with the gate bypassed but no entitlement: server rejects every write and read.

---

## 8. Open questions

0. Which items are in the Base pack is a content decision, set per item with `tier_required = base`.
1. **ASSUMPTION:** where does the user buy premium? This spec assumes in the Cliona chat app, while signed in. The other apps only check the entitlement.
2. The three items marked **ASSUMPTION** above (account-switch edge case, free users downloading public catalog files, keeping owned premium items after a lapse).
