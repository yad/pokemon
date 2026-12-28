import assert from 'node:assert/strict';
import test from 'node:test';

import { copyText } from '../src/core/Clipboard.mjs';

const createDocument = () => {
  const appended = [];
  const document = {
    appended,
    body: {
      appendChild(element) {
        appended.push(element);
      },
    },
    createElement() {
      return {
        style: {},
        setAttribute() {},
        focus() {},
        select() {},
        remove() {
          this.removed = true;
        },
      };
    },
    execCommand(command) {
      return command === 'copy';
    },
  };
  return document;
};

test('copyText utilise l’API Clipboard quand elle est disponible', async () => {
  let copied = '';
  await copyText('lien', {
    clipboard: {
      async writeText(value) {
        copied = value;
      },
    },
  });
  assert.equal(copied, 'lien');
});

test('copyText utilise le fallback et nettoie son champ temporaire', async () => {
  const document = createDocument();
  await copyText('lien', { clipboard: undefined, document });
  assert.equal(document.appended.length, 1);
  assert.equal(document.appended[0].value, 'lien');
  assert.equal(document.appended[0].removed, true);
});

test('copyText signale un refus sans API de fallback', async () => {
  await assert.rejects(copyText('lien', {
    clipboard: {
      async writeText() {
        throw new Error('refused');
      },
    },
    document: undefined,
  }), /presse-papiers/);
});
