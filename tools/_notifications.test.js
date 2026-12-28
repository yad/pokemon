import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NOTIFICATION_STORAGE_KEY,
  getNotificationInterval,
  getSelectedNotificationProfiles,
  loadNotificationSettings,
  normalizeNotificationSettings,
  saveNotificationSettings,
} from '../src/core/Notifications.mjs';

const createStorage = initial => {
  const values = new Map(Object.entries(initial || {}));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
  };
};

test('les notifications sont désactivées par défaut', () => {
  assert.deepEqual(loadNotificationSettings(createStorage()), { ...DEFAULT_NOTIFICATION_SETTINGS });
});

test('les réglages sont normalisés et persistés séparément des sauvegardes', () => {
  const storage = createStorage();
  const settings = normalizeNotificationSettings({ enabled: true, profiles: ['ana', 'ana', ''], frequency: 'weekly' });
  assert.deepEqual(settings, { enabled: true, profiles: ['ana'], frequency: 'weekly' });
  assert.equal(saveNotificationSettings(settings, storage), true);
  assert.deepEqual(loadNotificationSettings(storage), settings);
  assert.ok(storage.getItem(NOTIFICATION_STORAGE_KEY));
});

test('les fréquences et les profils sauvegardés sont respectés', () => {
  assert.equal(getNotificationInterval('daily'), 24 * 60 * 60 * 1000);
  assert.equal(getNotificationInterval('weekly'), 7 * 24 * 60 * 60 * 1000);
  const settings = { enabled: true, profiles: ['ana', 'inconnu'], frequency: 'daily' };
  assert.deepEqual(getSelectedNotificationProfiles(settings, { ana: { pokedex: {} } }), ['ana']);
  assert.deepEqual(getSelectedNotificationProfiles({ ...settings, enabled: false }, { ana: {} }), []);
});
