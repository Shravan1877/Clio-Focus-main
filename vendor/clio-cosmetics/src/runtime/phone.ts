// The one running copy of the kit inside an app, wired to the phone: expo-sqlite for
// storage, expo-file-system for the art cache, expo-crypto for ids and hashes.
import { CryptoDigestAlgorithm, digest, randomUUID } from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import type { RemoteDeps } from '../assets/remote';
import type { CatalogItem, Loadout, Slot } from '../catalog/types';
import { openPhoneDb } from '../store/expoDb';
import { createCosmetics, type CosmeticsState, type InitOptions } from './core';

const DOWNLOAD_TIMEOUT_MS = 20000;

async function fetchBytes(url: string): Promise<Uint8Array> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), DOWNLOAD_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: abort.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  } finally {
    clearTimeout(timer);
  }
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const buf = await digest(CryptoDigestAlgorithm.SHA256, bytes as Uint8Array<ArrayBuffer>);
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Cached art lives in the app's document folder, so the system never clears it. */
function artFolder(): Directory {
  const dir = new Directory(Paths.document, 'clio-cosmetics-art');
  dir.create({ intermediates: true, idempotent: true });
  return dir;
}

const remote: RemoteDeps = {
  fetchBytes,
  sha256,
  cache: {
    async read(name) {
      const file = new File(artFolder(), name);
      return file.exists ? await file.bytes() : null;
    },
    async write(name, bytes) {
      const file = new File(artFolder(), name);
      await file.write(bytes);
    },
  },
};

export const cosmetics = createCosmetics({ openDb: () => openPhoneDb(), randomId: randomUUID, remote });

// Back in the foreground: retry the live catalog and any art that failed to download.
let lastSync = 0;
AppState.addEventListener('change', (s) => {
  if (s !== 'active' || !cosmetics.getState().ready || Date.now() - lastSync < 60000) return;
  lastSync = Date.now();
  cosmetics.syncOnline().catch(() => {});
});

export function useCosmeticsState(): CosmeticsState {
  return useSyncExternalStore(cosmetics.subscribe, cosmetics.getState, cosmetics.getState);
}

/** Once, at app start. */
export function initCosmetics(options: InitOptions): Promise<void> {
  lastSync = Date.now();
  return cosmetics.init(options);
}

/** Reports an earned achievement. The kit grants its item once, ever, and queues the reveal. */
export async function reportAchievement(key: string, text: { title: string; description: string }): Promise<void> {
  await cosmetics.reportAchievement(key, text);
}

export interface UseCosmetics {
  owned: CatalogItem[];
  loadout: Loadout;
  /** Puts an owned item on, or takes a slot off with null. Saves straight away. */
  equip(slot: Slot, id: string | null): void;
  catalog: CatalogItem[];
}

function equip(slot: Slot, id: string | null) {
  cosmetics.equip(slot, id).catch((e: Error) => console.warn(`clio-cosmetics: equip refused: ${e.message}`));
}

/** For custom UI: what the user owns and wears, and the whole catalog. */
export function useCosmetics(): UseCosmetics {
  const s = useCosmeticsState();
  return { owned: s.owned, loadout: s.loadout, equip, catalog: s.catalog.catalog.items };
}
