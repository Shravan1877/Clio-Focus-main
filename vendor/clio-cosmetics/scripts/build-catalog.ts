// Fills in catalog.json from the art and the positions sheet, checks it, and writes
// the bundled copy. Run after any change to art, positions or the catalog:
//
//   npm run build-catalog
//
// What it does:
// 1. Copies x, y (and back_x, back_y) from Cosmetics-Positions.md into catalog.json.
// 2. Reads each art file's size into w, h (back_w, back_h) and its SHA-256 into hash (back_hash).
// 3. Checks the catalog (unique ids and unlock keys, files exist, positions, naming rules).
//    Any problem stops the script with a list of what's wrong, and nothing is written.
// 4. If anything changed, raises catalog_version by 1 and sets "updated" to today.
// 5. Writes catalog.json, the bundled copy assets/catalog.json, the starter art in
//    assets/bundled/, and the generated art modules used by the kit and the preview app.

import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Catalog, CatalogItem } from '../src/catalog/types';
import { validateCatalog } from '../src/catalog/validate';
import { lottieAnimation, sha256, svgSize } from './lib/art';
import { parsePositions } from './lib/positions';

const ROOT = resolve(__dirname, '..');
const CATALOG = join(ROOT, 'catalog.json');
const POSITIONS = join(ROOT, 'Cosmetics-Positions.md');
const ART = join(ROOT, 'art');
const BUNDLED_DIR = join(ROOT, 'assets', 'bundled');
const BUNDLED_CATALOG = join(ROOT, 'assets', 'catalog.json');
const BUNDLED_MODULE = join(ROOT, 'src', 'assets', 'bundledArt.generated.ts');
const DEV_DIR = join(ROOT, 'dev', 'generated');

/** Clio's base art. Optional until Sravan adds it; the renderer draws a placeholder without it. */
const BASE_ART = join(ART, 'base', 'clio_base.svg');

// TODO(sravan): art that isn't made yet. These are warnings, not errors, so the rest
// can be built. Remove each line once the file is in art/. Anything else missing fails.
const PENDING_ART = new Set([
  'outfit_tiny_tie.svg',
  'headwear_cone_of_shame_back.svg',
  'outfit_ascended_form_back.svg',
  'prop_orbiting_moons_back.svg',
]);

// The order fields are written in, so catalog.json stays easy to read.
const FIELD_ORDER: (keyof CatalogItem)[] = [
  'id', 'name', 'slot', 'format', 'file', 'back_file',
  'x', 'y', 'back_x', 'back_y', 'w', 'h', 'back_w', 'back_h', 'rotation',
  'motion', 'motion_preset', 'rarity', 'tier_required', 'bundled', 'app', 'unlock',
  'hash', 'back_hash',
];

interface ArtInfo {
  w: number;
  h: number;
  hash: string;
  svg?: string;
  lottie?: Record<string, unknown>;
}

const errors: string[] = [];
const warnings: string[] = [];
const art = new Map<string, ArtInfo>(); // file name -> info

function readArt(slot: string, file: string, owner: string): ArtInfo | null {
  const path = join(ART, slot, file);
  if (!existsSync(path)) {
    if (PENDING_ART.has(file)) warnings.push(`${owner}: ${file} isn't made yet (pending art)`);
    else errors.push(`${owner}: art file missing: art/${slot}/${file}`);
    return null;
  }
  if (PENDING_ART.has(file)) warnings.push(`${file} now exists: remove it from PENDING_ART in scripts/build-catalog.ts`);
  const buf = readFileSync(path);
  try {
    let info: ArtInfo;
    if (file.endsWith('.svg')) {
      const svg = buf.toString('utf8');
      info = { ...svgSize(svg), hash: sha256(buf), svg };
    } else {
      const anim = lottieAnimation(buf);
      info = { w: anim.w, h: anim.h, hash: sha256(buf), lottie: anim.json };
    }
    art.set(file, info);
    return info;
  } catch (e) {
    errors.push(`${owner}: can't read art/${slot}/${file}: ${(e as Error).message}`);
    return null;
  }
}

function ordered(item: CatalogItem): CatalogItem {
  const out: Record<string, unknown> = {};
  for (const k of FIELD_ORDER) if (item[k] !== undefined) out[k] = item[k];
  for (const k of Object.keys(item)) if (!(k in out)) out[k] = (item as unknown as Record<string, unknown>)[k];
  return out as unknown as CatalogItem;
}

function localDate(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function main() {
  const before = readFileSync(CATALOG, 'utf8');
  const catalog = JSON.parse(before) as Catalog;
  const positions = parsePositions(readFileSync(POSITIONS, 'utf8'));
  const catalogIds = new Set(catalog.items.map((i) => i.id));

  // Every row in the positions sheet must be a catalog item.
  for (const id of positions.keys()) {
    if (!catalogIds.has(id)) errors.push(`Cosmetics-Positions.md has a row for "${id}", which isn't in the catalog`);
  }

  catalog.items = catalog.items.map((original) => {
    const item = { ...original };
    const isBackground = item.slot === 'background';

    // 1. Positions
    if (isBackground) {
      item.x = 0;
      item.y = 0;
      item.back_x = null;
      item.back_y = null;
    } else {
      const pos = positions.get(item.id);
      if (!pos) errors.push(`${item.id}: no row in Cosmetics-Positions.md`);
      else if (pos.x === null || pos.y === null) errors.push(`${item.id}: x or y is empty in Cosmetics-Positions.md`);
      else {
        item.x = pos.x;
        item.y = pos.y;
      }
      if (item.back_file) {
        if (pos?.back === undefined) errors.push(`${item.id}: has a back_file but its Back part says n/a`);
        else if (pos.back === null) warnings.push(`${item.id}: back part position not measured yet`);
        item.back_x = pos?.back?.x ?? null;
        item.back_y = pos?.back?.y ?? null;
      } else {
        if (pos?.back) errors.push(`${item.id}: Back part has a position but the item has no back_file`);
        item.back_x = null;
        item.back_y = null;
      }
    }

    // 2. Sizes and hashes
    const main = readArt(item.slot, item.file, item.id);
    item.w = main?.w ?? null;
    item.h = main?.h ?? null;
    item.hash = main?.hash ?? null;
    const back = item.back_file ? readArt(item.slot, item.back_file, item.id) : null;
    item.back_w = back?.w ?? null;
    item.back_h = back?.h ?? null;
    item.back_hash = back?.hash ?? null;

    return ordered(item);
  });

  // 3. Rules
  errors.push(...validateCatalog(catalog));

  if (errors.length > 0) {
    console.error(`\nbuild-catalog FAILED with ${errors.length} problem(s):\n`);
    for (const e of errors) console.error(`  ✗ ${e}`);
    console.error('\nNothing was written.\n');
    process.exit(1);
  }

  // 4. Version
  const strip = (c: Catalog) => JSON.stringify({ ...c, catalog_version: 0, updated: '' });
  const changed = strip(JSON.parse(before)) !== strip(catalog);
  if (changed) {
    catalog.catalog_version += 1;
    catalog.updated = localDate();
  }

  // 5. Write
  const json = JSON.stringify(catalog, null, 2) + '\n';
  writeFileSync(CATALOG, json);
  writeFileSync(BUNDLED_CATALOG, json);

  rmSync(BUNDLED_DIR, { recursive: true, force: true });
  mkdirSync(BUNDLED_DIR, { recursive: true });
  const bundledFiles: string[] = [];
  for (const item of catalog.items.filter((i) => i.bundled)) {
    for (const file of [item.file, item.back_file]) {
      if (!file || !art.has(file)) continue;
      copyFileSync(join(ART, item.slot, file), join(BUNDLED_DIR, file));
      bundledFiles.push(file);
    }
  }

  const base = existsSync(BASE_ART) ? readFileSync(BASE_ART, 'utf8') : null;
  if (base) copyFileSync(BASE_ART, join(BUNDLED_DIR, 'clio_base.svg'));
  else warnings.push("Clio's base art (art/base/clio_base.svg) isn't there yet: a placeholder blob is drawn instead");

  writeArtModule(BUNDLED_MODULE, bundledFiles, base, BUNDLED_DIR, '../../assets/bundled');
  rmSync(DEV_DIR, { recursive: true, force: true });
  mkdirSync(DEV_DIR, { recursive: true });
  writeArtModule(join(DEV_DIR, 'devArt.ts'), [...art.keys()], base, DEV_DIR, '.');

  // Report
  const items = catalog.items;
  const complete = items.filter((i) => i.w !== null && i.hash !== null).length;
  console.log(`\nbuild-catalog OK: ${items.length} items, ${complete} with size and hash.`);
  console.log(`catalog_version ${catalog.catalog_version}${changed ? ' (raised: the catalog changed)' : ' (unchanged)'}`);
  console.log(`Bundled starter art: ${bundledFiles.length} files in assets/bundled/`);
  if (warnings.length) {
    console.log(`\n${warnings.length} warning(s):`);
    for (const w of warnings) console.log(`  ! ${w}`);
  }
  console.log('');
}

/**
 * Writes a TS module holding SVG text and Lottie animations, keyed by file name.
 * Lottie JSON goes in its own .json file next to the module (loaded with require),
 * so TypeScript doesn't have to type-check huge object literals.
 */
function writeArtModule(modulePath: string, files: string[], base: string | null, jsonDir: string, jsonImport: string) {
  const svgLines: string[] = [];
  const lottieLines: string[] = [];
  for (const file of files) {
    const info = art.get(file)!;
    if (info.svg !== undefined) svgLines.push(`  ${JSON.stringify(file)}: ${JSON.stringify(info.svg)},`);
    if (info.lottie) {
      const jsonName = `${file}.json`;
      writeFileSync(join(jsonDir, jsonName), JSON.stringify(info.lottie));
      lottieLines.push(`  ${JSON.stringify(file)}: require(${JSON.stringify(`${jsonImport}/${jsonName}`)}),`);
    }
  }
  const text = [
    '// GENERATED by scripts/build-catalog.ts. Do not edit by hand.',
    '/* eslint-disable */',
    '',
    '// Metro bundles the JSON files below. Declared here so the kit needs no Node types.',
    'declare const require: (path: string) => object;',
    '',
    "/** Clio's base art, or null while it isn't made yet. */",
    `export const BASE_SVG: string | null = ${JSON.stringify(base)};`,
    '',
    '/** SVG text by file name. */',
    'export const SVG_ART: Record<string, string> = {',
    ...svgLines,
    '};',
    '',
    '/** Lottie animations (the JSON inside each .lottie) by file name. */',
    'export const LOTTIE_ART: Record<string, object> = {',
    ...lottieLines,
    '};',
    '',
  ].join('\n');
  writeFileSync(modulePath, text);
}

main();
