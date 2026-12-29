import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';

import React from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

let server;
let Backpack;

before(async () => {
  server = await createServer({
    configLoader: 'native',
    configFile: 'vite.config.mjs',
    root: process.cwd(),
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  ({ default: Backpack } = await server.ssrLoadModule('/src/components/Backpack/Backpack.js'));
});

after(async () => {
  await server?.close();
});

const pokeballs = {
  pokeball: { name: 'Poké Ball', timer: 60000 },
  superball: { name: 'Super Ball', timer: 60000 },
  'ultra-ball': { name: 'Hyper Ball', timer: 60000 },
};

const renderBackpack = (items, settings) => renderToString(React.createElement(Backpack, {
  items,
  settings,
  pokeballs,
}));

test('le sac signale les stocks faibles, épuisés et maximaux avec un compte à rebours', () => {
  const now = Date.now();
  const html = renderBackpack([
    { type: 'pokeball', name: 'Poké Ball', quantity: 2 },
    { type: 'superball', name: 'Super Ball', quantity: 0 },
    { type: 'ultra-ball', name: 'Hyper Ball', quantity: 100 },
  ], {
    pokeball: 2,
    superball: 0,
    'ultra-ball': 100,
    'lastReFill-pokeball': now - 1000,
    'lastReFill-superball': now - 1000,
    'lastReFill-ultra-ball': now - 1000,
  });

  assert.match(html, /Stock faible/);
  assert.match(html, /Épuisé/);
  assert.match(html, /Stock maximal/);
  assert.match(html, /Prochaine recharge dans/);
  assert.match(html, /× 2/);
});

test('le sac indique qu’une recharge est disponible et demande une planification si nécessaire', () => {
  const now = Date.now();
  const readyHtml = renderBackpack([
    { type: 'pokeball', name: 'Poké Ball', quantity: 1 },
  ], {
    pokeball: 1,
    'lastReFill-pokeball': now - 61000,
  });
  const unknownHtml = renderBackpack([
    { type: 'pokeball', name: 'Poké Ball', quantity: 1 },
  ], { pokeball: 1 });

  assert.match(readyHtml, /Recharge disponible/);
  assert.match(unknownHtml, /Prochaine recharge à planifier/);
});
