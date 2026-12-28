import assert from 'node:assert/strict';
import test from 'node:test';
import {
  claimAutoRepair,
  repairAndReload,
  resetPwa,
  updatePwa,
} from '../src/pwaUpdate.mjs';

const fakeWorker = (state) => {
  const listeners = new Set();
  return {
    state,
    messages: [],
    postMessage(message) { this.messages.push(message); },
    addEventListener(_, listener) { listeners.add(listener); },
    removeEventListener(_, listener) { listeners.delete(listener); },
    setState(next) { this.state = next; [...listeners].forEach((l) => l()); },
  };
};

const fakeServiceWorker = (registration) => ({
  getRegistration: async () => registration,
});

const fast = { installTimeout: 50, updateTimeout: 50, registrationTimeout: 50 };

test('active immédiatement une mise à jour déjà téléchargée', async () => {
  const waiting = fakeWorker('installed');
  const registration = { waiting, update: async () => assert.fail('update inutile') };

  assert.equal(await updatePwa(fakeServiceWorker(registration), fast), true);
  assert.deepEqual(waiting.messages, [{ type: 'SKIP_WAITING' }]);
});

test('recherche, attend l’installation puis active', async () => {
  const installing = fakeWorker('installing');
  const registration = {
    waiting: null,
    installing: null,
    update: async () => {
      registration.installing = installing;
      setTimeout(() => {
        registration.waiting = installing;
        installing.setState('installed');
      }, 5);
    },
  };

  assert.equal(await updatePwa(fakeServiceWorker(registration), fast), true);
  assert.deepEqual(installing.messages, [{ type: 'SKIP_WAITING' }]);
});

test('retourne false quand aucune nouvelle version n’existe', async () => {
  const registration = { waiting: null, installing: null, update: async () => {} };
  assert.equal(await updatePwa(fakeServiceWorker(registration), fast), false);
});

test('rejette quand le nouveau worker devient redundant', async () => {
  const installing = fakeWorker('installing');
  const registration = {
    waiting: null,
    installing,
    update: async () => setTimeout(() => installing.setState('redundant'), 5),
  };
  registration.installing = installing;

  await assert.rejects(updatePwa(fakeServiceWorker(registration), fast), /redundant/);
});

test('ne reste pas suspendu si update() ne répond jamais', async () => {
  const registration = { waiting: null, update: () => new Promise(() => {}) };
  await assert.rejects(updatePwa(fakeServiceWorker(registration), fast), /Délai dépassé/);
});

test('ne reste pas suspendu si l’installation traîne', async () => {
  const installing = fakeWorker('installing');
  const registration = { waiting: null, installing, update: async () => {} };
  await assert.rejects(updatePwa(fakeServiceWorker(registration), fast), /Délai dépassé/);
});

test('ne reste pas suspendu si getRegistration() ne répond jamais', async () => {
  const sw = { getRegistration: () => new Promise(() => {}) };
  await assert.rejects(updatePwa(sw, fast), /Délai dépassé/);
});

test('signale l’absence de PWA enregistrée ou de support', async () => {
  await assert.rejects(updatePwa(undefined), /ne prend pas en charge/);
  await assert.rejects(updatePwa(fakeServiceWorker(undefined), fast), /Aucune PWA/);
});

test('resetPwa désenregistre tout, vide seulement les caches PokéApp et ignore les erreurs partielles', async () => {
  const unregistered = [];
  const deleted = [];
  const serviceWorker = {
    getRegistrations: async () => [
      { unregister: async () => { unregistered.push('a'); return true; } },
      { unregister: async () => { throw new Error('boom'); } },
    ],
  };
  const cacheStorage = {
    keys: async () => ['workbox-precache-v2', 'pokemon-images-v1', 'other-application-v1'],
    delete: async (key) => { deleted.push(key); return true; },
  };

  const result = await resetPwa({ serviceWorker, cacheStorage });

  assert.deepEqual(unregistered, ['a']);
  assert.deepEqual(deleted, ['workbox-precache-v2', 'pokemon-images-v1']);
  assert.equal(deleted.includes('other-application-v1'), false);
  assert.equal(result.unregistered, 1);
  assert.equal(result.deletedCaches, 2);
  assert.equal(result.errors.length, 1);
});

test('resetPwa fonctionne sans service worker ni Cache API', async () => {
  const result = await resetPwa({ serviceWorker: undefined, cacheStorage: undefined });
  assert.deepEqual(result, { unregistered: 0, deletedCaches: 0, errors: [] });
});

test('repairAndReload recharge même si la réparation échoue', async () => {
  let reloaded = 0;
  await repairAndReload({
    serviceWorker: { getRegistrations: async () => { throw new Error('boom'); } },
    cacheStorage: { keys: async () => { throw new Error('boom'); } },
    reload: () => { reloaded += 1; },
  });
  assert.equal(reloaded, 1);
});

test('claimAutoRepair limite à une réparation par minute', () => {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };

  assert.equal(claimAutoRepair(storage, 1_000_000), true);
  assert.equal(claimAutoRepair(storage, 1_030_000), false);
  assert.equal(claimAutoRepair(storage, 1_061_000), true);
  assert.equal(claimAutoRepair({ getItem() { throw new Error('no storage'); } }, 0), false);
});
