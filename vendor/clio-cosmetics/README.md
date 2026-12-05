# clio-cosmetics

The shared cosmetics kit for every Clio app: the catalog, owned items, unlocking, drawing Clio, the wardrobe and syncing. Rules and architecture are in `CLAUDE.md`; the build plan is in `PHASES.md`.

## Folders

| Folder | What's in it |
| :-- | :-- |
| `src/` | The kit itself. `src/index.ts` is the only public entry point. |
| `assets/` | Starter art and the bundled copy of the catalog (filled in phase 1). |
| `scripts/` | `build-catalog.ts` and `upload-assets.ts` (phases 1 and 6). |
| `dev/` | The preview app, used to check everything by eye on a phone. |
| `art/` | Sravan's art files, as exported from Figma. |

## One-time setup

You need Node.js (LTS). Then, from this folder:

```
npm install
cd dev
npm install
cd ..
npm run build-catalog
```

## After changing art, positions or the catalog

Drop art into `art/<slot>/` (Clio's base goes in `art/base/clio_base.svg`), fill in `Cosmetics-Positions.md`, then run:

```
npm run build-catalog
```

It copies positions into `catalog.json`, reads every file's size and fingerprint (SHA-256), checks everything, raises `catalog_version` if anything changed, and refreshes the bundled copy and the preview app's art. If something is wrong it stops and lists the problems without writing anything. Then check the items in the preview app.

## Publish new cosmetics (no app update needed)

After `build-catalog`, upload the art and the catalog to Supabase Storage, then check what phones will see:

```
npm run upload-assets     # art first, catalog.json last, to cosmetics/v1
npm run check-online      # downloads everything like a phone would and checks every fingerprint
```

Phones pick up the new catalog the next time an app starts or comes back to the foreground. `upload-assets` needs `.env` at the repo root (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_BUCKET`). `.env` is never committed and the secret key never goes into an app.

Add `--test` to either command to use the separate `test/` folder instead (the same catalog plus an online-only test item), and `--dry-run` to `upload-assets` to see the file list without uploading.

## Check the kit's code

From this folder:

```
npm test            # unit tests
npm run typecheck   # TypeScript
cd dev && npm test  # render tests: draws Clio with every item at every size
```

## Run the preview app on your Android phone

1. Install **Expo Go** from the Play Store.
2. Make sure the phone and this computer are on the same Wi-Fi.
3. From this folder run `npm run dev` (or `cd dev` then `npx expo start`).
4. A QR code appears in the terminal. Open Expo Go on the phone and scan it.

The app opens and shows "clio-cosmetics preview". From phase 2 on, it shows the playground with Clio and every item.

If the phone can't connect (for example on office or public Wi-Fi), run `npx expo start --tunnel` instead.

Expo Go only works while the kit uses libraries Expo Go already includes. If a later phase needs more, the preview app moves to a development build (`npx expo run:android`), and this README will say so.

## How the preview app uses the kit

The preview app imports the kit as `clio-cosmetics`, exactly like a real app would. Behind the scenes, `dev/metro.config.js` and `dev/tsconfig.json` point that name at `../src`, so changes to the kit show up in the preview app straight away with no reinstall. All libraries come from `dev/node_modules`, so there's only one copy of each.

## Using the kit in an app

Apps install it from GitHub, pinned to a tag:

```
"clio-cosmetics": "github:<owner>/clio-cosmetics#v1.0.0"
```

The integration guide (about five lines of code) is added in phase 8.
