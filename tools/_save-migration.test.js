import assert from 'node:assert/strict';
import test from 'node:test';

import { BACKUP_NAME, CORRUPTED_BACKUP_NAME, SAVE_NAME, loadSaves } from '../src/core/SaveMigration.mjs';

const createStorage = initial => {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
};

test('une sauvegarde JSON invalide ne plante pas et est conservée', () => {
  const raw = '{json invalide';
  const storage = createStorage({ [SAVE_NAME]: raw });

  assert.deepEqual(loadSaves(storage), {});
  assert.equal(storage.getItem(BACKUP_NAME), raw);
  assert.equal(storage.getItem(CORRUPTED_BACKUP_NAME), raw);
  assert.equal(storage.getItem(SAVE_NAME), raw);
});

test('une sauvegarde non objet est rejetée sans être écrasée', () => {
  const raw = '[]';
  const storage = createStorage({ [SAVE_NAME]: raw });

  assert.deepEqual(loadSaves(storage), {});
  assert.equal(storage.getItem(BACKUP_NAME), raw);
  assert.equal(storage.getItem(SAVE_NAME), raw);
});

test('la migration WebP conserve la version originale', () => {
  const raw = JSON.stringify({ profile: { img: 'img/pokemon/1.png' } });
  const storage = createStorage({ [SAVE_NAME]: raw });
  const result = loadSaves(storage);

  assert.equal(result.profile.img, 'img/pokemon/1.webp');
  assert.equal(storage.getItem(BACKUP_NAME), raw);
  assert.notEqual(storage.getItem(SAVE_NAME), raw);
});
