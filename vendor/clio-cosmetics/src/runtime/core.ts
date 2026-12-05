// The kit's running state: catalog, owned items, equipped look and the reveal queue.
// No phone APIs in here (those are passed in), so tests can drive it with Node's SQLite.

import { downloadArt, fetchRemoteCatalog, loadCachedArt, type DownloadReport, type RemoteDeps } from '../assets/remote';
import { getBundledCatalog, loadCatalog, type CatalogIndex } from '../catalog';
import type { CatalogItem, Loadout, Slot } from '../catalog/types';
import type { Db } from '../store/db';
import { migrate } from '../store/schema';
import {
  equip as saveEquip,
  getLoadout,
  getOwnedIds,
  loadCatalogCache,
  openStore,
  saveCatalogCache,
  type Session,
  type StoreEnv,
} from '../store/store';
import {
  getPendingReveals,
  grantEarnedAchievements,
  markRevealShown,
  reportAchievement as unlock,
  type AchievementText,
  type PendingReveal,
  type UnlockResult,
} from '../unlock/unlock';

export interface InitOptions {
  app: 'cliocus' | 'chat';
  /**
   * Public Supabase Storage folder holding catalog.json and the art, e.g.
   * https://<project>.supabase.co/storage/v1/object/public/cosmetics/v1
   */
  storageBaseUrl: string;
  /** Only for signed-in paid users (used from phase 9). */
  supabase?: unknown;
  getAuthToken?: () => Promise<string | null>;
}

export interface CosmeticsState {
  ready: boolean;
  catalog: CatalogIndex;
  /** Owned items the catalog knows. Unknown ids are kept in storage but hidden here. */
  owned: CatalogItem[];
  ownedIds: ReadonlySet<string>;
  loadout: Loadout;
  /** Unlocks waiting to be shown, oldest first. */
  reveals: PendingReveal[];
}

export interface OnlineReport extends DownloadReport {
  /** The live catalog's version if it was newer and adopted, else null. */
  adoptedCatalog: number | null;
}

export interface CosmeticsDeps {
  openDb: () => Promise<Db>;
  randomId: () => string;
  now?: () => Date;
  /** Defaults to the bundled catalog. */
  catalog?: CatalogIndex;
  /** Network, art cache and hashing. Without it the kit stays offline. */
  remote?: RemoteDeps;
}

export function createCosmetics(deps: CosmeticsDeps) {
  const bundled = deps.catalog ?? getBundledCatalog();
  const fresh = (catalog: CatalogIndex): CosmeticsState => ({
    ready: false,
    catalog,
    owned: [],
    ownedIds: new Set(),
    loadout: catalog.catalog.default_loadout,
    reveals: [],
  });
  let state = fresh(bundled);
  const listeners = new Set<() => void>();
  let ctx: { env: StoreEnv; session: Session; baseUrl: string } | null = null;
  let starting: Promise<void> | null = null;
  let online: Promise<OnlineReport> | null = null;

  function set(next: Partial<CosmeticsState>) {
    state = { ...state, ...next };
    listeners.forEach((l) => l());
  }

  async function refresh() {
    if (!ctx) return;
    const db = ctx.env.db;
    const ids = await getOwnedIds(db);
    set({
      ready: true,
      ownedIds: new Set(ids),
      owned: ids.map((id) => state.catalog.byId.get(id)).filter((i): i is CatalogItem => !!i),
      loadout: await getLoadout(db),
      reveals: await getPendingReveals(db),
    });
  }

  async function ready() {
    if (!starting) throw new Error('clio-cosmetics: call initCosmetics() once at app start before using the kit');
    await starting;
    return ctx!;
  }

  /** Switches to a newer catalog: grants any new starters and achievements it now covers. */
  async function adoptCatalog(catalog: CatalogIndex) {
    const c = ctx!;
    set({ catalog });
    await openStore(c.env, catalog);
    await grantEarnedAchievements(c.env, c.session, catalog);
    await refresh();
  }

  async function goOnline(): Promise<OnlineReport> {
    const c = ctx!;
    const report: OnlineReport = { adoptedCatalog: null, downloaded: [], failed: [] };
    if (!deps.remote || !c.baseUrl) return report;

    const remote = await fetchRemoteCatalog(deps.remote, c.baseUrl);
    if (remote && remote.index.catalog.catalog_version > state.catalog.catalog.catalog_version) {
      await saveCatalogCache(c.env.db, remote.index.catalog.catalog_version, remote.json, c.env.now());
      await adoptCatalog(remote.index);
      report.adoptedCatalog = remote.index.catalog.catalog_version;
    }

    await refresh(); // pick up anything new (e.g. grants that arrived another way)
    const missing = await loadCachedArt(deps.remote, state.owned);
    const result = await downloadArt(deps.remote, c.baseUrl, missing);
    report.downloaded = result.downloaded;
    report.failed = result.failed;
    return report;
  }

  const api = {
    /** Once, at app start. Calling it again returns the same start-up. */
    init(options: InitOptions): Promise<void> {
      if (!starting) {
        starting = (async () => {
          const db = await deps.openDb();
          const env: StoreEnv = { db, app: options.app, now: deps.now ?? (() => new Date()), randomId: deps.randomId };

          // A live catalog saved earlier wins over the bundled one if it's newer.
          await migrate(db);
          const cached = await loadCatalogCache(db);
          if (cached && cached.version > bundled.catalog.catalog_version) {
            try {
              set({ catalog: loadCatalog(JSON.parse(cached.json)) });
            } catch {
              // a damaged cache: keep the bundled catalog
            }
          }

          const session = await openStore(env, state.catalog);
          ctx = { env, session, baseUrl: options.storageBaseUrl.replace(/\/+$/, '') };
          await grantEarnedAchievements(env, session, state.catalog);
          await refresh();
          // Art saved on earlier runs works offline straight away.
          if (deps.remote) await loadCachedArt(deps.remote, state.owned);
        })();
        starting.then(
          () => void api.syncOnline().catch(() => {}),
          () => {
            starting = null; // let a later call retry
          },
        );
      }
      return starting;
    },

    /**
     * Fetches the live catalog (kept if newer) and downloads art for owned items that
     * isn't cached yet. Safe to call often: runs one at a time; failures retry next call.
     */
    syncOnline(): Promise<OnlineReport> {
      // Each call gets a full run of its own, after any run in progress, so a grant made
      // during a sync still gets its art fetched.
      const run: Promise<OnlineReport> = (online ?? Promise.resolve())
        .catch(() => undefined)
        .then(() => ready())
        .then(goOnline);
      online = run;
      run.finally(() => {
        if (online === run) online = null;
      }).catch(() => {});
      return run;
    },

    /**
     * Loads art for these items from the cache or the network, owned or not. The wardrobe
     * uses it so locked items show their real shape. Failures are ignored (shown as "?").
     */
    async fetchArtFor(items: CatalogItem[]): Promise<DownloadReport> {
      const c = await ready();
      if (!deps.remote || !c.baseUrl) return { downloaded: [], failed: [] };
      const missing = await loadCachedArt(deps.remote, items);
      return downloadArt(deps.remote, c.baseUrl, missing);
    },

    async reportAchievement(key: string, text: AchievementText): Promise<UnlockResult> {
      const { env, session } = await ready();
      const result = await unlock(env, session, state.catalog, key, text);
      if (result.status === 'granted') {
        await refresh();
        void api.syncOnline().catch(() => {}); // fetch the new item's art
      }
      return result;
    },

    /** Saves straight away. Throws EquipError if not allowed (not owned, wrong slot…). */
    async equip(slot: Slot, id: string | null): Promise<void> {
      const { env, session } = await ready();
      set({ loadout: await saveEquip(env, session, state.catalog, slot, id) });
    },

    async markRevealShown(grantId: string): Promise<void> {
      const { env } = await ready();
      await markRevealShown(env, grantId);
      await refresh();
    },

    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** For tests and the preview app's reset button. */
    async close() {
      if (starting) await starting.catch(() => {});
      if (online) await online.catch(() => {});
      await ctx?.env.db.close();
      ctx = null;
      starting = null;
      state = fresh(bundled);
      listeners.forEach((l) => l());
    },

    /** Internal: the database, for the plan setting and tests. */
    async db() {
      return (await ready()).env.db;
    },
  };
  return api;
}

export type Cosmetics = ReturnType<typeof createCosmetics>;
