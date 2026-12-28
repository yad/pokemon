import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import { getImageUrl, migrateImageIdentifiers } from '../src/core/Images.mjs';

const require = createRequire(import.meta.url);
const { prepareAssets } = require('./_images.js');
const projectRoot = fileURLToPath(new URL('../', import.meta.url));

test('prepareAssets retourne le dossier des sources d’images', () => {
  assert.equal(prepareAssets(projectRoot), path.join(projectRoot, 'assets'));
});

test('prepareAssets signale l’absence des sources', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pokemon-images-'));
  try {
    assert.throws(() => prepareAssets(root), /Sources assets\/img absentes/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('getImageUrl convertit les anciens formats en WebP', () => {
  assert.equal(getImageUrl('img/pokemon/1.png'), 'img/pokemon/1.webp');
  assert.equal(getImageUrl('/img/pokemon/1.jpg'), '/img/pokemon/1.webp');
  assert.equal(getImageUrl('img/pokemon/1.webp'), 'img/pokemon/1.webp');
});

test('migrateImageIdentifiers migre et déduplique les variants', () => {
  const result = migrateImageIdentifiers({
    img: 'img/pokemon/1.png',
    variants: ['img/fakemon/1-mega-x.png', 'img/fakemon/1-mega-x.webp'],
  });

  assert.equal(result.img, 'img/pokemon/1.webp');
  assert.deepEqual(result.variants, ['img/fakemon/1-mega-x.webp']);
});
