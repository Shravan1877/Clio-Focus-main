// Online art (CLAUDE.md section 6): the live catalog and non-starter art come from
// Supabase Storage, are checked against their SHA-256, cached on the phone and used
// offline afterwards. Only data files are ever downloaded, never code.
//
// Network, disk and hashing are passed in, so tests can use a pretend server.

import { strFromU8, unzipSync } from 'fflate';
import { indexCatalog, type CatalogIndex } from '../catalog';
import type { Catalog, CatalogItem } from '../catalog/types';
import { validateCatalog } from '../catalog/validate';
import { addArt, getLottie, getSvg } from './art';

export interface RemoteDeps {
  /** GET a URL. Throws on network errors and non-2xx answers. */
  fetchBytes(url: string): Promise<Uint8Array>;
  /** SHA-256 as lowercase hex. */
  sha256(bytes: Uint8Array): Promise<string>;
  /** The art cache on the phone, keyed by file name. */
  cache: {
    read(name: string): Promise<Uint8Array | null>;
    write(name: string, bytes: Uint8Array): Promise<void>;
  };
}

export interface ArtFile {
  file: string;
  hash: string;
}

/** The art files an item needs (front and back), skipping art that isn't made yet. */
export function artFilesOf(item: CatalogItem): ArtFile[] {
  const out: ArtFile[] = [];
  if (item.hash) out.push({ file: item.file, hash: item.hash });
  if (item.back_file && item.back_hash) out.push({ file: item.back_file, hash: item.back_hash });
  return out;
}

const hasArt = (file: string) => (file.endsWith('.svg') ? getSvg(file) !== null : getLottie(file) !== null);

/** Cache name: the hash is part of it, so new art under the same file name is fetched again. */
const cacheName = (a: ArtFile) => `${a.hash}-${a.file}`;

/** Turns downloaded bytes into art the renderer can use, and adds it. */
export function addArtBytes(file: string, bytes: Uint8Array) {
  if (file.endsWith('.svg')) {
    addArt({ svg: { [file]: strFromU8(bytes) } });
    return;
  }
  // .lottie is a zip; the animation JSON is in a/ (dotLottie v2) or animations/ (v1).
  const files = unzipSync(bytes);
  const name = Object.keys(files).find((n) => /^(a|animations)\/[^/]+\.json$/.test(n));
  if (!name) throw new Error(`${file}: no animation inside`);
  addArt({ lottie: { [file]: JSON.parse(strFromU8(files[name])) } });
}

/** Loads cached art for these items. Returns the files that still need downloading. */
export async function loadCachedArt(deps: RemoteDeps, items: CatalogItem[]): Promise<ArtFile[]> {
  const missing: ArtFile[] = [];
  for (const art of items.flatMap(artFilesOf)) {
    if (hasArt(art.file)) continue; // bundled, or already loaded
    try {
      const bytes = await deps.cache.read(cacheName(art));
      if (bytes) addArtBytes(art.file, bytes);
      else missing.push(art);
    } catch {
      missing.push(art); // unreadable cache entry: fetch it again
    }
  }
  return missing;
}

export interface DownloadReport {
  downloaded: string[];
  failed: string[];
}

/** Downloads art, checks each file's SHA-256, caches it and adds it. Failures are retried next time. */
export async function downloadArt(deps: RemoteDeps, baseUrl: string, files: ArtFile[]): Promise<DownloadReport> {
  const report: DownloadReport = { downloaded: [], failed: [] };
  for (const art of files) {
    try {
      // ?v= makes a changed file a new URL, so no CDN serves the old copy.
      const bytes = await deps.fetchBytes(`${baseUrl}/${art.file}?v=${art.hash.slice(0, 12)}`);
      const hash = await deps.sha256(bytes);
      if (hash !== art.hash) throw new Error('hash mismatch');
      addArtBytes(art.file, bytes);
      await deps.cache.write(cacheName(art), bytes);
      report.downloaded.push(art.file);
    } catch {
      report.failed.push(art.file);
    }
  }
  return report;
}

/** The live catalog, or null if it can't be fetched or isn't valid. */
export async function fetchRemoteCatalog(deps: RemoteDeps, baseUrl: string): Promise<{ index: CatalogIndex; json: string } | null> {
  try {
    const bytes = await deps.fetchBytes(`${baseUrl}/catalog.json?t=${Date.now()}`);
    const json = strFromU8(bytes);
    const data = JSON.parse(json) as Catalog;
    if (validateCatalog(data).length > 0) return null; // never adopt a broken catalog
    return { index: indexCatalog(data), json };
  } catch {
    return null;
  }
}
