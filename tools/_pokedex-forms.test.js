import assert from 'node:assert/strict';
import test from 'node:test';

import { groupPokedexForms } from '../src/core/PokedexForms.js';
import { canSkipPokeball } from '../src/core/Pokeball.js';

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

test('canSkipPokeball requires the exact variant to have been caught', () => {
  const pokemon = {
    id: 89,
    img: 'img/pokemon/89-gigamax.webp',
    status: 'caught',
  };

  assert.equal(canSkipPokeball(pokemon, { 89: { status: 'caught' } }, []), false);
  assert.equal(canSkipPokeball(pokemon, { 89: { status: 'caught' } }, ['img/pokemon/89-gigamax.webp']), true);
});

test('canSkipPokeball keeps base Pokémon and evolution-chain checks', () => {
  const caughtBase = {
    id: 89,
    img: 'img/pokemon/89.webp',
    status: 'caught',
  };

  assert.equal(canSkipPokeball(caughtBase, { 89: { status: 'caught' } }, []), true);
  assert.equal(canSkipPokeball({ ...caughtBase, status: 'unk' }, {}, []), false);

  const evolution = {
    id: 89,
    img: 'img/pokemon/89.webp',
    status: 'caught',
    evolveInfo: {
      evolvePokemon: {
        id: 90,
        img: 'img/pokemon/90.webp',
        status: 'caught',
      },
      regionChainEvolution: [],
    },
  };
  assert.equal(canSkipPokeball(evolution, {
    89: { status: 'caught' },
    90: { status: 'caught' },
  }, []), true);

  evolution.evolveInfo.evolvePokemon.status = 'unk';
  assert.equal(canSkipPokeball(evolution, {
    89: { status: 'caught' },
    90: { status: 'caught' },
  }, []), true, 'stats de Pokédex should remain authoritative for evolution bases');
  assert.equal(canSkipPokeball(evolution, { 89: { status: 'caught' } }, []), false);
});
