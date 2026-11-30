/**
 * data/silhouettes — the species drawings inlined into every plant page.
 *
 * They are generated elsewhere (scripts/sync-silhouettes.mjs asks the plant
 * database to draw them) and committed here, so two things can go quietly wrong:
 * a species can be published with no drawing, or a drawing can stop matching the
 * manifest that says where it came from. Both are checked on every build.
 * Inlined markup also has to be inert, so that is checked here as well as at sync.
 */

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const plants = JSON.parse(read('data/plants.public.json'));
const manifest = JSON.parse(read('data/.silhouette-sync.json'));
const sha = (s) => createHash('sha256').update(s).digest('hex');

describe('silhouettes', () => {
  it('were drawn from the species data this build publishes', () => {
    assert.equal(manifest.plantsSha, sha(read('data/plants.public.json')),
      'plants.public.json changed since the drawings were made — run npm run sync:silhouettes');
  });

  it('exist for every published species, unedited', () => {
    const recorded = new Map(manifest.files.map((f) => [f.file, f.sha256]));
    for (const p of plants) {
      const file = `${p.slug}.svg`;
      assert.ok(recorded.has(file), `no silhouette for ${p.slug}`);
      assert.equal(sha(read(`data/silhouettes/${file}`)), recorded.get(file), `${file} was edited by hand`);
    }
  });

  it('exist as card drawings for every published species, unedited', () => {
    const recorded = new Map(manifest.cards.map((f) => [f.file, f.sha256]));
    for (const p of plants) {
      const file = `${p.slug}.svg`;
      assert.ok(recorded.has(file), `no card silhouette for ${p.slug}`);
      assert.equal(sha(read(`public/silhouettes/${file}`)), recorded.get(file), `${file} was edited by hand`);
    }
  });

  it('are inert markup', () => {
    const all = [
      ...manifest.files.map((f) => `data/silhouettes/${f.file}`),
      ...manifest.cards.map((f) => `public/silhouettes/${f.file}`),
    ];
    for (const file of all) {
      const svg = read(file);
      assert.ok(svg.startsWith('<svg '), file);
      assert.doesNotMatch(svg, /<script|<foreignObject|\son\w+=|href="(?!#)/i, file);
    }
  });
});
