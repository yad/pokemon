import assert from 'node:assert/strict';
import test from 'node:test';

import { getRegionNavigationGuard, shouldRefreshRegionEncounters } from '../src/AppNavigation.mjs';

test('ne garde pas la navigation quand l’URL et l’état sont déjà alignés', () => {
  assert.equal(getRegionNavigationGuard('Kanto', 'Kanto', 'Kanto'), null);
});

test('garde la navigation vers une nouvelle région', () => {
  assert.equal(getRegionNavigationGuard('Johto', 'Kanto', 'Kanto'), 'Johto');
});

test('garde la navigation si l’URL ou l’état est encore obsolète', () => {
  assert.equal(getRegionNavigationGuard('Kanto', 'Johto', 'Kanto'), 'Kanto');
  assert.equal(getRegionNavigationGuard('Johto', 'Johto', 'Kanto'), 'Johto');
  assert.equal(getRegionNavigationGuard('Kanto', undefined, 'Kanto'), 'Kanto');
});

test('rafraîchit les rencontres après un changement de région depuis l’URL', () => {
  const routes = {
    encounters: { page: 'encounters' },
    noMorePokemons: { page: 'character', id: 'noMorePokemons' },
  };

  assert.equal(shouldRefreshRegionEncounters('encounters', undefined, routes), true);
  assert.equal(shouldRefreshRegionEncounters('character', 'noMorePokemons', routes), true);
  assert.equal(shouldRefreshRegionEncounters('pokedex', undefined, routes), false);
});
