import assert from 'node:assert/strict';
import test from 'node:test';

import { groupPokedexForms } from '../src/core/PokedexForms.js';

test('le Pokédex+ suit chaque Pokémon de ses variants, Méga puis Gigamax, dans l’ordre régional', () => {
  const entry = (id, suffixes) => {
    const base = { img: `img/pokemon/${id}.webp` };
    return { base, forms: [base, ...suffixes.map(suffix => ({ img: `img/fakemon/${id}-${suffix}.webp` }))] };
  };
  const result = groupPokedexForms([entry(16, ['gmax', 'mega-x', 'alola']), entry(3, ['mega-y', 'sacha', 'gmax'])]);
  assert.deepEqual(result.map(({ img }) => img.split('/').pop().replace('.webp', '')), [
    '16', '16-alola', '16-mega-x', '16-gmax', '3', '3-sacha', '3-mega-y', '3-gmax',
  ]);
});
