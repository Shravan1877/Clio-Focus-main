import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { getBundledCatalog } from '../src/catalog';
import { silhouette } from '../src/ui/silhouette';

test('every colour becomes the silhouette colour; "none" and shapes stay', () => {
  const xml = `<svg><defs><linearGradient id="g"><stop stop-color="#fff"/></linearGradient></defs>
    <path d="M0 0" fill="#F5821F" stroke="#000" stroke-width="3" fill-rule="evenodd"/>
    <rect fill="url(#g)" style="fill:#123456;stroke:none"/><circle fill="none" stroke="red"/></svg>`;
  const out = silhouette(xml, '#CCC');
  assert.doesNotMatch(out, /#F5821F|#000"|#fff|#123456|"red"|url\(#g\)/);
  assert.match(out, /stroke-width="3"/);
  assert.match(out, /fill-rule="evenodd"/);
  assert.match(out, /fill="none"/);
  assert.match(out, /stroke:none/);
  assert.match(out, /d="M0 0"/);
});

test('every item\'s real art turns into a one-colour silhouette', () => {
  for (const item of getBundledCatalog().catalog.items) {
    if (item.format !== 'svg' || !item.hash) continue;
    const xml = readFileSync(join(__dirname, '..', 'art', item.slot, item.file), 'utf8');
    const colours = new Set(
      [...silhouette(xml, '#C9C0AE').matchAll(/(?:fill|stroke|stop-color)\s*[=:]\s*"?([^";\s]+)/gi)].map((m) => m[1].toLowerCase()),
    );
    colours.delete('none');
    assert.deepEqual([...colours], ['#c9c0ae'], `${item.id} keeps other colours: ${[...colours]}`);
  }
});
