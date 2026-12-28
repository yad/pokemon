import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatEncounterDate,
  getNextEncounterDate,
  getNextEncounterMessage,
} from '../src/core/EncounterSchedule.mjs';

test('la prochaine rencontre normale est au début de la minute suivante', () => {
  const now = new Date(2026, 0, 15, 10, 20, 30, 500);
  const next = getNextEncounterDate('Kanto', now);

  assert.equal(next.getFullYear(), 2026);
  assert.equal(next.getMonth(), 0);
  assert.equal(next.getDate(), 15);
  assert.equal(next.getHours(), 10);
  assert.equal(next.getMinutes(), 21);
  assert.equal(next.getSeconds(), 0);
  assert.equal(next.getMilliseconds(), 0);
  assert.equal(now.getSeconds(), 30, 'la date fournie ne doit pas être mutée');
  assert.equal(formatEncounterDate('Kanto', now), '10:21');
  assert.equal(
    getNextEncounterMessage('Kanto', now),
    'Prochaine rencontre possible : 10:21.',
  );
});

test('la prochaine rencontre normale passe correctement au jour suivant', () => {
  const next = getNextEncounterDate('Kanto', new Date(2026, 0, 15, 23, 59, 30));

  assert.equal(next.getDate(), 16);
  assert.equal(next.getHours(), 0);
  assert.equal(next.getMinutes(), 0);
});

test('le Parc Safari planifie la prochaine rencontre au prochain minuit local', () => {
  const now = new Date(2026, 0, 15, 10, 20, 30);
  const next = getNextEncounterDate('Safari', now);

  assert.equal(next.getFullYear(), 2026);
  assert.equal(next.getMonth(), 0);
  assert.equal(next.getDate(), 16);
  assert.equal(next.getHours(), 0);
  assert.equal(next.getMinutes(), 0);
  assert.equal(next.getSeconds(), 0);
  assert.match(getNextEncounterMessage('Safari', now), /^Prochaine rencontre possible : .+\.$/);
});
