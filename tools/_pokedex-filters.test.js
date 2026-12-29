import assert from 'node:assert/strict';
import test from 'node:test';

import { filterPokemons, getPokedexFilterOptions, groupPokedexForms } from '../src/core/PokedexFilters.js';

const pokemons = [
  { id: 1, name: 'Bulbizarre', region: 'Kanto', type1: 'grass', type2: 'poison', img: 'img/pokemon/1.webp', rate: 30, captureRate: 3, status: 'caught' },
  { id: 25, name: 'Pikachu', region: 'Kanto', type1: 'electric', img: 'img/pokemon/25.webp', rate: 20, captureRate: 2, status: 'view' },
  { id: 25, name: 'Pikachu', region: 'Alola', type1: 'electric', img: 'img/pokemon/25-alola.webp', modifier: 'Forme régionale', rate: 10, captureRate: 1, status: 'unk' },
];

test('la recherche ignore les accents et accepte les numéros', () => {
  const result = filterPokemons(pokemons, { search: '025' });
  assert.equal(result.length, 2);
  assert.ok(result.every(pokemon => pokemon.id === 25));
  assert.equal(filterPokemons(pokemons, { search: 'bulbi' }).length, 1);
});

test('les filtres combinent type et statut sans changer l’ordre', () => {
  const result = filterPokemons(pokemons, { type: 'electric', status: 'unk' });
  assert.deepEqual(result.map(({ img }) => img), ['img/pokemon/25-alola.webp']);
  const reversed = [...pokemons].reverse();
  assert.deepEqual(filterPokemons(reversed), reversed);
});

test('le Pokédex+ groupe normales, variants, Méga puis Gigamax en gardant l’ordre régional', () => {
  const entry = (id, suffixes) => {
    const base = { img: `img/pokemon/${id}.webp` };
    return { base, forms: [base, ...suffixes.map(suffix => ({ img: `img/fakemon/${id}-${suffix}.webp` }))] };
  };
  const result = groupPokedexForms([entry(16, ['gmax', 'mega-x', 'alola']), entry(3, ['mega-y', 'sacha', 'gmax'])]);
  assert.deepEqual(result.map(({ img }) => img.split('/').pop().replace('.webp', '')), [
    '16', '3', '16-alola', '3-sacha', '16-mega-x', '3-mega-y', '16-gmax', '3-gmax',
  ]);
});

test('les options exposent tous les types déclarés', () => {
  const options = getPokedexFilterOptions(pokemons, {
    types: { fairy: 'Fée', stellar: 'Stellaire' },
  });
  assert.ok(options.types.includes('fairy'));
  assert.ok(options.types.includes('stellar'));
});
