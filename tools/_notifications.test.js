import assert from 'node:assert/strict';
import test from 'node:test';

import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NOTIFICATION_STORAGE_KEY,
  getEncounterNotificationPath,
  getNotificationInterval,
  getSelectedNotificationProfiles,
  loadNotificationSettings,
  normalizeNotificationSettings,
  saveNotificationSettings,
} from '../src/core/Notifications.mjs';
import { getEncounterExpiry } from '../src/core/EncounterSchedule.mjs';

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

test('une notification mène à la rencontre dans la bonne zone', () => {
  const path = getEncounterNotificationPath({ trainer: 'ana', region: 'Kanto', uuid: '291220261022', name: 'PIKACHU' });
  assert.equal(path, '/ana/Kanto/encounters?encounter=291220261022&name=PIKACHU');
});

test('l’expiration se déduit de la minute d’apparition', () => {
  assert.deepEqual(getEncounterExpiry('291220262355', 10), new Date(2026, 11, 30, 0, 5));
  assert.deepEqual(getEncounterExpiry('10120261022', 10), new Date(2026, 0, 1, 10, 32));
  assert.equal(getEncounterExpiry('safari-2026-12-29', 10), null);
});
