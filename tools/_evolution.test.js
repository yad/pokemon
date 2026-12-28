import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { getRegionalForm, selectEvolutionCandidates } from '../src/core/Evolution.mjs';

const names = candidates => candidates.map(({ name }) => name);

test('Axoloto de Paldea ne peut évoluer que en Terraiste', () => {
  const pokemon = { img: 'img/pokemon/194-paldea.webp' };
  const candidates = [
    { name: 'Terraiste', evolutionRequiredRegion: 'paldea' },
    { name: 'Maraiste' },
  ];

  assert.equal(getRegionalForm(pokemon.img), 'paldea');
  assert.deepEqual(names(selectEvolutionCandidates(pokemon, candidates)), ['Terraiste']);
});

test('les données Paldea réelles sélectionnent Terraiste', () => {
  const pokedex = JSON.parse(readFileSync(
    new URL('../src/core/pokedex/pokedex.Paldea.json', import.meta.url),
    'utf8',
  ));
  const pokemon = pokedex.find(({ id, img }) => id === 194 && img.includes('-paldea'));
  const candidates = pokedex.filter(
    ({ chain, form }) => chain === pokemon.chain && form === pokemon.form + 1,
  );

  assert.deepEqual(names(selectEvolutionCandidates(pokemon, candidates)), ['Terraiste']);
});

test('une forme de base exclut les évolutions réservées à une région', () => {
  const pokemon = { img: 'img/pokemon/194.png' };
  const candidates = [
    { name: 'Terraiste', evolutionRequiredRegion: 'paldea' },
    { name: 'Maraiste' },
  ];

  assert.deepEqual(names(selectEvolutionCandidates(pokemon, candidates)), ['Maraiste']);
});

test('les branches d’une même forme régionale restent disponibles', () => {
  const pokemon = { img: 'img/pokemon/79-galar.png' };
  const candidates = [
    { name: 'Flagadoss', evolutionRequiredRegion: 'galar' },
    { name: 'Roigada', evolutionRequiredRegion: 'galar' },
    { name: 'Flagadoss de base' },
  ];

  assert.deepEqual(
    names(selectEvolutionCandidates(pokemon, candidates)),
    ['Flagadoss', 'Roigada'],
  );
});

test('les évolutions ramifiées sans forme régionale sont inchangées', () => {
  const pokemon = { img: 'img/pokemon/133.png' };
  const candidates = [{ name: 'Aquali' }, { name: 'Voltali' }, { name: 'Pyroli' }];

  assert.deepEqual(names(selectEvolutionCandidates(pokemon, candidates)), names(candidates));
});
