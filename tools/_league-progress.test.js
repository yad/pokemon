import assert from 'node:assert/strict';
import test from 'node:test';

import { getLeagueProgress, recordLeagueResult } from '../src/core/LeagueProgress.mjs';

const options = { region: 'Kanto', teamKey: 'team-a', index: 0, opponentCount: 3 };

test('une victoire débloque seulement l’adversaire suivant', () => {
  const settings = recordLeagueResult({}, { ...options, won: true });
  const progress = getLeagueProgress(settings, 'Kanto', 'team-a');
  assert.equal(progress.unlockedIndex, 1);
  assert.equal(progress.results[0], 'win');
});

test('défaite et égalité ne débloquent pas et restent rejouables', () => {
  const loss = recordLeagueResult({}, { ...options, won: false });
  const draw = recordLeagueResult({}, { ...options, won: false, draw: true });
  assert.equal(getLeagueProgress(loss, 'Kanto', 'team-a').unlockedIndex, 0);
  assert.equal(getLeagueProgress(draw, 'Kanto', 'team-a').results[0], 'draw');
});

test('un saut d’adversaire est refusé et les équipes sont isolées', () => {
  const settings = recordLeagueResult({}, { ...options, index: 1, won: true });
  assert.deepEqual(settings, {});
  const won = recordLeagueResult({}, { ...options, won: true });
  const otherTeam = recordLeagueResult(won, { ...options, teamKey: 'team-b', won: false });
  assert.equal(getLeagueProgress(otherTeam, 'Kanto', 'team-a').unlockedIndex, 1);
  assert.equal(getLeagueProgress(otherTeam, 'Kanto', 'team-b').unlockedIndex, 0);
});

test('la progression finale est bornée par le nombre d’adversaires', () => {
  let settings = {};
  for (let index = 0; index < 3; index += 1) {
    settings = recordLeagueResult(settings, { ...options, index, won: true, opponentCount: 3 });
  }
  assert.equal(getLeagueProgress(settings, 'Kanto', 'team-a').unlockedIndex, 3);
});
