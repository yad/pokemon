import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { createServer } from 'vite';

let server;
let app;
let core;
let battle;
let appFooter;

const createStorage = () => {
  const values = new Map();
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

const makeSetters = routesSeen => ({
  setSettings() {},
  setTrainerAllCaught() {},
  setTrainerStatsPokedex() {},
  setTrainerVariants() {},
  setDisplayedPokemons() {},
  setRoute(route) {
    routesSeen.push(route);
  },
});

const makeRoutes = () => ({
  encounters: { page: 'encounters' },
  noMorePokemons: { page: 'character', id: 'noMorePokemons' },
});

before(async () => {
  globalThis.localStorage = createStorage();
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
  app = await server.ssrLoadModule('/src/App.fn.js');
  core = await server.ssrLoadModule('/src/core/index.js');
  battle = await server.ssrLoadModule('/src/core/Battle.js');
  appFooter = await server.ssrLoadModule('/src/App.Footer.js');
});

after(async () => {
  await server?.close();
  delete globalThis.localStorage;
});

test('le footer revient aux rencontres lors du changement depuis le message sans Pokémon', () => {
  globalThis.localStorage = createStorage();
  const routes = {
    encounters: { page: 'encounters' },
    pokedex: { page: 'pokedex' },
    noMorePokemons: { page: 'character', id: 'noMorePokemons' },
  };
  let savedSettings;
  let savedRegionUrl;
  const routeUpdates = [];
  const setters = {
    setSettings(settings) {
      savedSettings = settings;
    },
    setRegionUrl(region, page) {
      savedRegionUrl = { region, page };
    },
    setRoute(route) {
      routeUpdates.push(route);
    },
    setDisplayedPokemons() {},
  };
  const states = {
    settings: { region: 'Johto', levels: {} },
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    route: { page: 'character', id: 'noMorePokemons' },
    regions: ['Kanto', 'Johto'],
    pageParam: 'character',
  };

  const footer = appFooter.getFooter(setters, states, routes, false);
  assert.equal(typeof footer.prev.action, 'function');
  footer.prev.action();

  assert.equal(savedSettings.region, 'Kanto');
  assert.deepEqual(savedRegionUrl, { region: 'Kanto', page: 'encounters' });
  assert.equal(routeUpdates.at(-1).page, 'encounters');
});

test('le footer bloque les régions depuis les écrans désactivés du Parc Safari', () => {
  globalThis.localStorage = createStorage();
  const routes = {
    encounters: { page: 'encounters' },
    pokedex: { page: 'pokedex' },
    pokedexPlus: { page: 'pokedexPlus' },
    team: { page: 'team' },
    rewards: { page: 'rewards' },
    pokeradar: { page: 'pokeradar' },
    pokamera: { page: 'pokamera' },
    noMorePokemons: { page: 'character', id: 'noMorePokemons' },
  };
  let savedRegionUrl;
  let savedSettings;
  const setters = {
    setSettings(settings) {
      savedSettings = settings;
    },
    setRegionUrl(region, page) {
      savedRegionUrl = { region, page };
    },
    setRoute() {},
    setDisplayedPokemons() {},
  };
  const states = {
    settings: { region: 'Safari', levels: {} },
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    route: { page: 'character', id: 'noMorePokemons' },
    regions: ['Kanto', 'Johto', 'Safari'],
    pageParam: 'pokedex',
  };

  const footer = appFooter.getFooter(setters, states, routes, false);
  assert.equal(footer.prev.action, false);
  assert.equal(footer.first.action, false);
  assert.equal(footer.next.action, false);
  assert.equal(footer.last.action, false);
  assert.equal(savedSettings, undefined);
  assert.equal(savedRegionUrl, undefined);
});

test('le footer permet les régions depuis les écrans disponibles du Parc Safari', () => {
  globalThis.localStorage = createStorage();
  const routes = {
    encounters: { page: 'encounters' },
    pokedex: { page: 'pokedex' },
    noMorePokemons: { page: 'character', id: 'noMorePokemons' },
  };
  let savedSettings;
  let savedRegionUrl;
  const setters = {
    setSettings(settings) {
      savedSettings = settings;
    },
    setRegionUrl(region, page) {
      savedRegionUrl = { region, page };
    },
    setRoute() {},
    setDisplayedPokemons() {},
  };
  const states = {
    settings: { region: 'Safari', levels: {} },
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    route: { page: 'character', id: 'noMorePokemons' },
    regions: ['Kanto', 'Johto', 'Safari'],
    pageParam: 'encounters',
  };

  const footer = appFooter.getFooter(setters, states, routes, false);
  assert.equal(typeof footer.prev.action, 'function');
  footer.prev.action();

  assert.equal(savedSettings.region, 'Johto');
  assert.deepEqual(savedRegionUrl, { region: 'Johto', page: 'encounters' });
});

test('les progrès régionaux sont recalculés avec les nouvelles variantes et le nouveau niveau', () => {
  const regions = core.getRegions();
  const stats = {};
  regions.forEach(region => core.getPokedex(region).forEach(pokemon => {
    stats[pokemon.id] = { count: 1, status: 'caught' };
  }));
  const variants = core.getPokedex('Kanto').flatMap(pokemon => pokemon.variants.map(variant => variant.img));
  const levels = Object.fromEntries(regions.map(region => [region, 1_000_000_000]));

  const kanto = app.getRegionProgress(stats, variants, { region: 'Kanto', levels }, 'Kanto');
  const johto = app.getRegionProgress(stats, variants, { region: 'Johto', levels }, 'Johto');

  assert.equal(kanto.variantsPercent, 100);
  assert.equal(johto.variantsPercent, 51);
  assert.equal(kanto.level, 100);
  assert.equal(johto.level, 100);
});

test('la capture copie les niveaux et enregistre les XP dans la même écriture', () => {
  const storage = createStorage();
  globalThis.localStorage = storage;
  const states = {
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    settings: { region: 'Kanto', levels: { Kanto: 10 } },
  };
  const pokemon = {
    id: 1,
    uuid: 'capture-test',
    img: 'img/pokemon/1.webp',
    variants: [],
    level: 5,
    form: 1,
    status: 'unk',
  };
  const originalLevels = states.settings.levels;
  const result = app.saveRegionCaught(pokemon.uuid, pokemon, states);

  assert.equal(originalLevels.Kanto, 10);
  assert.notEqual(result.newSettings.levels, originalLevels);
  assert.equal(result.newSettings.levels.Kanto, 10 + core.getXpFormPokemonLevel(5, 1));
  assert.equal(result.xpAdded, true);
  assert.equal(result.saveError, null);
  const saved = JSON.parse(storage.getItem('pkmn-save'));
  assert.equal(saved.test.settings.levels.Kanto, result.newSettings.levels.Kanto);
});

test('une écriture refusée affiche une erreur sans mettre à jour les états', () => {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => { throw new Error('quota'); },
  };
  const states = {
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    settings: { region: 'Kanto', levels: {} },
  };
  const pokemon = {
    id: 1,
    uuid: 'capture-error',
    img: 'img/pokemon/1.webp',
    variants: [],
    level: 5,
    form: 1,
    status: 'unk',
  };
  const result = app.saveRegionCaught(pokemon.uuid, pokemon, states);
  assert.ok(result.saveError);

  const routesSeen = [];
  const stateUpdates = [];
  const setters = makeSetters(routesSeen);
  ['setSettings', 'setTrainerAllCaught', 'setTrainerStatsPokedex', 'setTrainerVariants'].forEach(name => {
    setters[name] = () => stateUpdates.push(name);
  });
  app.updateCaught(pokemon, setters, result, states, makeRoutes());

  assert.deepEqual(stateUpdates, []);
  assert.equal(routesSeen.at(-1).page, 'character');
  assert.match(routesSeen.at(-1).message, /sauvegarde a échoué/);
});

test('les événements multiples conservent leur ordre et leur continuation', () => {
  const stats = {};
  core.getPokedex('Kanto').forEach(pokemon => {
    stats[pokemon.id] = { count: 1, status: 'caught' };
  });
  const pokemon = { ...core.getPokedex('Kanto').find(entry => entry.id === 1), status: 'unk', level: undefined };
  const routesSeen = [];
  const states = {
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: stats,
    trainerVariants: [],
    settings: { region: 'Kanto', levels: {} },
  };
  const newStates = {
    newSettings: states.settings,
    newTrainerAllCaught: {},
    newTrainerStatsPokedex: stats,
    newTrainerVariants: [],
    xpAdded: true,
  };
  app.updateCaught(pokemon, makeSetters(routesSeen), newStates, states, makeRoutes());

  let action = routesSeen.find(route => route.page === 'pokemonDetails')?.action;
  assert.equal(typeof action, 'function');
  const messages = [];
  for (let index = 0; index < 3; index += 1) {
    action();
    const route = routesSeen.at(-1);
    assert.equal(route.page, 'character');
    messages.push(route.message);
    action = route.action;
  }
  assert.match(messages[0], /Plante/);
  assert.match(messages[1], /Poison/);
  assert.match(messages[2], /151 Pokemon de Kanto/);
  action();
  assert.equal(routesSeen.at(-1).page, 'encounters');
});

test('la route d’évolution transmet sa continuation au terme du parcours', () => {
  const pokemon = {
    ...core.getPokedex('Kanto').find(entry => entry.id === 1),
    status: 'unk',
    level: 100,
    uuid: 'evolution-test',
  };
  const routesSeen = [];
  const states = {
    trainer: 'test',
    trainerAllCaught: {},
    trainerStatsPokedex: {},
    trainerVariants: [],
    settings: { region: 'Kanto', levels: { Kanto: 1_000_000_000 } },
  };
  const newStates = {
    newSettings: states.settings,
    newTrainerAllCaught: {},
    newTrainerStatsPokedex: {},
    newTrainerVariants: [],
    xpAdded: true,
  };
  let completed = 0;
  app.updateCaught(pokemon, makeSetters(routesSeen), newStates, states, makeRoutes(), () => {
    completed += 1;
  });

  const details = routesSeen.find(route => route.page === 'pokemonDetails');
  assert.equal(typeof details?.action, 'function');
  details.action();
  const evolveRoute = routesSeen.find(route => route.page === 'evolve');
  assert.equal(typeof evolveRoute?.action, 'function');
  evolveRoute.action();
  assert.equal(completed, 1);
});

test('les liens d’équipe malformés sont rejetés sans exception', () => {
  const stats = {};
  core.getPokedex('Kanto').forEach(pokemon => {
    stats[pokemon.id] = { count: 1, status: 'caught' };
  });
  const team = core.getCaughtPokemon(stats, [], ['Kanto']).slice(0, 6);
  assert.equal(team.length, 6);
  const keys = team.map(({ key }) => key);
  const valid = battle.decodeTeam(battle.encodeTeam('test', keys));
  assert.equal(valid.trainer, 'test');
  assert.equal(valid.team.length, 6);
  assert.equal(battle.decodeTeam(`%E0%A4%A~${keys.join(',')}`), null);
  assert.equal(battle.decodeTeam(null), null);
});
