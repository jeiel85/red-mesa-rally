// The import map pins three.js with subresource integrity. Run from the repo root: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (p) => fs.readFileSync(new URL(p, root), 'utf8');
const map = JSON.parse(read('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);

test('three.js and every addon the game imports carry an integrity hash', () => {
  const integrity = map.integrity || {};
  const wanted = [map.imports.three];
  for (const f of fs.readdirSync(new URL('src/', root)).filter((n) => n.endsWith('.js'))) {
    for (const m of read(`src/${f}`).matchAll(/from 'three\/addons\/([^']+)'/g)) wanted.push(map.imports['three/addons/'] + m[1]);
  }
  for (const url of wanted) assert.match(integrity[url] || '', /^sha384-[A-Za-z0-9+/]{64}$/, `no integrity for ${url}`);
});

test('integrity entries belong to the pinned three.js version', () => {
  const base = map.imports.three.replace(/build\/three\.module\.js$/, '');
  assert.ok(map.imports['three/addons/'].startsWith(base));
  for (const url of Object.keys(map.integrity)) assert.ok(url.startsWith(base), `${url} is not under ${base}`);
});
