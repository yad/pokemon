import assert from 'node:assert/strict';
import test from 'node:test';

import { getMatchupPreview, getMultiplier, TYPE_CHART } from '../src/core/TypeChart.mjs';

test('les types manquants ont des relations explicites', () => {
  assert.equal(getMultiplier('dark', 'ghost'), 1.5);
  assert.equal(getMultiplier('steel', 'fairy'), 1.5);
  assert.equal(getMultiplier('fairy', 'dragon'), 1.5);
  assert.equal(getMultiplier('dragon', 'fairy'), 0);
  assert.equal(getMultiplier('fighting', 'fairy'), 0.5);
  assert.equal(getMultiplier('normal', 'steel'), 0.5);
  assert.equal(getMultiplier('ghost', 'psychic'), 1.5);
});

test('Stellaire est explicitement neutre dans la règle simplifiée', () => {
  assert.deepEqual(TYPE_CHART.stellar, {});
  assert.equal(getMultiplier('stellar', 'dark'), 1);
  assert.equal(getMultiplier('fairy', 'stellar'), 1);
});

test('les doubles types et l’aperçu utilisent les mêmes multiplicateurs', () => {
  const attacker = { type1: 'dark', type2: 'flying' };
  const defender = { type1: 'ghost', type2: null };
  const preview = getMatchupPreview(attacker, defender);
  assert.equal(preview.pokemon1Attack.attackType, 'dark');
  assert.equal(preview.pokemon1Attack.multiplier, getMultiplier('dark', 'ghost'));
  assert.equal(preview.pokemon2Attack.multiplier, getMultiplier('ghost', 'dark', 'flying'));
});

test('une attaque sans type reste neutre au lieu de planter', () => {
  const preview = getMatchupPreview({ type1: null }, { type1: 'normal' });
  assert.equal(preview.pokemon1Attack.multiplier, 1);
  assert.equal(preview.pokemon1Attack.attackType, 'unknown');
});
