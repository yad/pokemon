import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';

let server;
let stats;
let app;
let core;

before(async () => {
  server = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true },
    resolve: {
      alias: {
        'file-saver': fileURLToPath(new URL('./_file-saver-stub.mjs', import.meta.url)),
      },
    },
  });
  stats = await server.ssrLoadModule('/src/core/Stats.js');
  app = await server.ssrLoadModule('/src/App.fn.js');
  core = await server.ssrLoadModule('/src/core/index.js');
});

after(async () => {
  await server?.close();
});

test('l’historique distingue deux captures Pokamera avec le même identifiant', () => {
  const pokemon = { id: 25, uuid: '25', region: 'Kanto', name: 'Pikachu', img: 'img/pokemon/25.webp' };
  const first = stats.appendCaptureHistory({}, pokemon, 'Kanto', 1000);
  const second = stats.appendCaptureHistory(first, pokemon, 'Kanto', 1001);
  const duplicate = stats.appendCaptureHistory(first, pokemon, 'Kanto', 1000);
  assert.equal(first.captureHistory.length, 1);
  assert.equal(second.captureHistory.length, 2);
  assert.equal(duplicate.captureHistory.length, 1);
});

test('les recharges distinguent attente, disponibilité, stock maximal et état inconnu', () => {
  const pokeball = { name: 'Poké Ball', timer: 60000 };
  const settings = { pokeball: 5, 'lastReFill-pokeball': 1000 };
  assert.equal(stats.getNextRecharge(settings, 'pokeball', pokeball, 2000).status, 'waiting');
  assert.equal(stats.getNextRecharge(settings, 'pokeball', pokeball, 61000).status, 'ready');
  assert.equal(stats.getNextRecharge({ ...settings, pokeball: 100 }, 'pokeball', pokeball, 2000).status, 'full');
  assert.equal(stats.getNextRecharge({}, 'pokeball', pokeball, 2000).status, 'unknown');
});

test('le tableau de bord compte les espèces uniques et les régions', async () => {
  const dashboard = stats.getStatsDashboard({ now: 1000 });
  assert.equal(dashboard.regionStats.length, 10);
  assert.equal(dashboard.totalPokemon, 1025);
  assert.equal(dashboard.totalCaught, 0);
  assert.equal(dashboard.recentCaptures.length, 0);
  assert.ok(dashboard.typeStats.length > 0);
  assert.ok(dashboard.recharges.length > 0);
});

test('une région ultérieure ne peut pas sauter une région précédente verrouillée', () => {
  const trainerStatsPokedex = {};
  const previousIds = new Set([
    ...core.getPokedex('Kanto'),
    ...core.getPokedex('Johto'),
  ].map(pokemon => pokemon.id));
  core.getPokedex('Hoenn').filter(pokemon => !previousIds.has(pokemon.id)).forEach(pokemon => {
    trainerStatsPokedex[pokemon.id] = { count: 1, status: 'caught' };
  });
  const regions = core.getTrainerRegions(trainerStatsPokedex, []);
  assert.deepEqual(regions, ['Kanto']);
  const entries = core.getRegionMapEntries({
    unlockedRegions: regions,
    trainerStatsPokedex,
    trainerVariants: [],
  });
  const safari = entries.find(entry => entry.region === 'Safari');
  assert.ok(safari.safariRegionProgress.every(entry => Boolean(entry.region)));
});

test('une capture à 0 % conserve la rencontre sans consommer de Poké Ball', () => {
  const routesSeen = [];
  let settingsWrites = 0;
  const states = {
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    settings: { region: 'Kanto', levels: { Kanto: 0 }, pokeball: 20 },
    level: 1,
  };
  app.launchPokeball(
    { id: 1, uuid: 'too-strong', name: 'Bulbizarre', img: 'img/pokemon/1.webp', level: 100 },
    { type: 'pokeball', name: 'Poké Ball', rate: 0, timer: 60000 },
    {
      setRoute: route => routesSeen.push(route),
      setSettings: () => { settingsWrites += 1; },
    },
    states,
    {},
  );
  assert.equal(routesSeen.length, 1);
  assert.equal(routesSeen[0].page, 'caught');
  assert.match(routesSeen[0].error, /0 %/);
  assert.equal(settingsWrites, 0);
  assert.equal(states.settings.pokeball, 20);
});

test('les anciennes rencontres peuvent alimenter les captures récentes', () => {
  const recent = stats.getRecentCaptures({}, {
    Kanto: {
      '010120260304': { id: 1 },
    },
  });
  assert.equal(recent.length, 1);
  assert.equal(recent[0].name, 'Bulbizarre');
  assert.equal(recent[0].region, 'Kanto');
});
