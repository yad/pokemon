import assert from 'node:assert/strict';
import test from 'node:test';

import { filterAndSortPokemons, getPokedexFilterOptions } from '../src/core/PokedexFilters.js';

const pokemons = [
  { id: 1, name: 'Bulbizarre', region: 'Kanto', type1: 'grass', type2: 'poison', img: 'img/pokemon/1.webp', rate: 30, captureRate: 3, status: 'caught' },
  { id: 25, name: 'Pikachu', region: 'Kanto', type1: 'electric', img: 'img/pokemon/25.webp', rate: 20, captureRate: 2, status: 'view' },
  { id: 25, name: 'Pikachu', region: 'Alola', type1: 'electric', img: 'img/pokemon/25-alola.webp', modifier: 'Forme régionale', rate: 10, captureRate: 1, status: 'unk' },
];

test('la recherche ignore les accents et accepte les numéros', () => {
  const result = filterAndSortPokemons(pokemons, { search: '025' });
  assert.equal(result.length, 2);
  assert.ok(result.every(pokemon => pokemon.id === 25));
  assert.equal(filterAndSortPokemons(pokemons, { search: 'bulbi' }).length, 1);
});

test('les filtres combinent type, région, statut et variante', () => {
  const result = filterAndSortPokemons(pokemons, {
    type: 'electric',
    region: 'Alola',
    status: 'unk',
    variant: 'missing',
  }, {}, ['img/pokemon/25.webp']);
  assert.deepEqual(result.map(({ img }) => img), ['img/pokemon/25-alola.webp']);
  assert.equal(filterAndSortPokemons(pokemons, { variant: 'caught' }, {}, ['img/pokemon/25-alola.webp']).length, 1);
});

test('les tris par captures et rareté sont déterministes', () => {
  const stats = { 1: { count: 4 }, 25: { count: 1 } };
  const byCaptures = filterAndSortPokemons(pokemons, { sort: 'captures' }, stats);
  assert.equal(byCaptures[0].id, 1);
  const byRarity = filterAndSortPokemons(pokemons, { sort: 'rarity' });
  assert.equal(byRarity[0].img, 'img/pokemon/25-alola.webp');
});

test('les options exposent les régions et tous les types déclarés', () => {
  const options = getPokedexFilterOptions(pokemons, {
    regions: ['Kanto', 'Alola'],
    types: { fairy: 'Fée', stellar: 'Stellaire' },
  });
  assert.ok(options.regions.includes('Kanto'));
  assert.ok(options.types.includes('fairy'));
  assert.ok(options.types.includes('stellar'));
});
