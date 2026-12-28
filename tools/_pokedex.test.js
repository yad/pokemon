import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const pokedexRoot = fileURLToPath(new URL('../src/core/pokedex/', import.meta.url));
const index = JSON.parse(fs.readFileSync(path.join(pokedexRoot, 'index.json'), 'utf8'));

const readRegion = region => JSON.parse(
  fs.readFileSync(path.join(pokedexRoot, `pokedex.${region}.json`), 'utf8'),
);

test('chaque région a des IDs uniques, des taux valides et des variants structurés', () => {
  for (const region of index.regions) {
    const pokemon = readRegion(region);
    const ids = new Set();

    for (const entry of pokemon) {
      assert.equal(ids.has(entry.id), false, `${region}: ID ${entry.id} dupliqué`);
      ids.add(entry.id);
      assert.equal(Number.isFinite(entry.rate) && entry.rate > 0, true, `${region}: taux invalide pour ${entry.id}`);
      assert.equal(Array.isArray(entry.variants), true, `${region}: variants invalides pour ${entry.id}`);
    }
  }
});

test('les totaux globaux correspondent aux données uniques', () => {
  const ids = new Set();
  const variants = new Set();

  for (const region of index.regions) {
    for (const entry of readRegion(region)) {
      ids.add(entry.id);
      entry.variants.forEach(variant => variants.add(variant.img));
    }
  }

  assert.equal(ids.size, index.totalPokemon);
  assert.equal(variants.size, index.totalSkins);
});
