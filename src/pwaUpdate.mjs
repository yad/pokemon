const INSTALL_TIMEOUT = 60000;
const UPDATE_TIMEOUT = 20000;
const REGISTRATION_TIMEOUT = 10000;
const REPAIR_GUARD_KEY = 'pwa-auto-repair';
const REPAIR_GUARD_DELAY = 60000;
const POKEAPP_CACHE_PREFIXES = ['workbox-', 'pokemon-images-'];

export const isPokeAppCache = key => POKEAPP_CACHE_PREFIXES.some(prefix => key.startsWith(prefix));

function withTimeout(promise, ms, message) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error(message)), ms);
    promise.then(
      value => {
        clearTimeout(timeout);
        resolve(value);
      },
      error => {
        clearTimeout(timeout);
        reject(error);
      },
    );
  });
}

function waitForInstallation(registration, worker, timeoutMs) {
  return new Promise((resolve, reject) => {
    if (!worker) {
      resolve(null);
      return;
    }

    const timer = { id: null };
    let cleanup = () => null;

    const onStateChange = () => {
      if (worker.state === 'installed' ||
          worker.state === 'activated') {
        cleanup();
        resolve(worker);
      } else if (worker.state === 'redundant') {
        cleanup();
        reject(new Error('Le nouveau service worker est devenu redundant. Vérifiez le précache Workbox.'));
      }
    };

    cleanup = () => {
      worker.removeEventListener('statechange', onStateChange);
      clearTimeout(timer.id);
    };

    timer.id = setTimeout(() => {
      cleanup();
      reject(new Error('Délai dépassé pendant l’installation du service worker.'));
    }, timeoutMs);

    worker.addEventListener('statechange', onStateChange);
    onStateChange();
  });
}

export async function updatePwa(serviceWorker, {
  installTimeout = INSTALL_TIMEOUT,
  updateTimeout = UPDATE_TIMEOUT,
  registrationTimeout = REGISTRATION_TIMEOUT,
} = {}) {
  if (!serviceWorker) {
    throw new Error('Ce navigateur ne prend pas en charge les mises à jour PWA.');
  }

  const registration = await withTimeout(
    serviceWorker.getRegistration(),
    registrationTimeout,
    'Délai dépassé pendant la lecture de l’enregistrement PWA.'
  );

  if (!registration) {
    throw new Error('Aucune PWA enregistrée.');
  }

  let worker = registration.waiting;

  if (!worker) {
    // update() peut rester suspendu (réseau capricieux) : on borne l'attente.
    await withTimeout(
      registration.update(),
      updateTimeout,
      'Délai dépassé pendant la recherche de mise à jour.'
    );

    worker = registration.installing;

    if (worker) {
      await waitForInstallation(registration, worker, installTimeout);
    }

    worker = registration.waiting || (
      worker?.state === 'installed' ? worker : null
    );
  }

  if (!worker) {
    return false;
  }

  if (worker.state === 'redundant') {
    throw new Error('Le nouveau service worker a échoué.');
  }

  if (worker.state === 'installed') {
    worker.postMessage({ type: 'SKIP_WAITING' });
    return true;
  }

  return false;
}

/**
 * Récupération « tout remettre à zéro » : désenregistre tous les service
 * workers et vide les caches Workbox/PokéApp de l'origine. Ne touche PAS aux
 * autres caches ni au localStorage (les sauvegardes y vivent).
 */
export async function resetPwa({
  serviceWorker = globalThis.navigator?.serviceWorker,
  cacheStorage = globalThis.caches,
} = {}) {
  const result = { unregistered: 0, deletedCaches: 0, errors: [] };

  if (serviceWorker?.getRegistrations) {
    try {
      const registrations = await serviceWorker.getRegistrations();
      const outcomes = await Promise.allSettled(registrations.map((registration) => registration.unregister()));

      outcomes.forEach((outcome) => {
        if (outcome.status === 'fulfilled') {
          result.unregistered += outcome.value ? 1 : 0;
        } else {
          result.errors.push(outcome.reason);
        }
      });
    } catch (error) {
      result.errors.push(error);
    }
  }

  if (cacheStorage?.keys) {
    try {
      const keys = await cacheStorage.keys();
      const pokeAppKeys = keys.filter(isPokeAppCache);
      const outcomes = await Promise.allSettled(pokeAppKeys.map((key) => cacheStorage.delete(key)));

      outcomes.forEach((outcome) => {
        if (outcome.status === 'fulfilled') {
          result.deletedCaches += outcome.value ? 1 : 0;
        } else {
          result.errors.push(outcome.reason);
        }
      });
    } catch (error) {
      result.errors.push(error);
    }
  }

  return result;
}

/**
 * Garde-fou anti-boucle pour les réparations automatiques : une seule
 * tentative par minute et par onglet (sessionStorage).
 */
export function claimAutoRepair(storage = globalThis.sessionStorage, now = Date.now()) {
  try {
    const last = Number(storage.getItem(REPAIR_GUARD_KEY)) || 0;

    if (now - last < REPAIR_GUARD_DELAY) {
      return false;
    }

    storage.setItem(REPAIR_GUARD_KEY, String(now));
    return true;
  } catch {
    // Sans stockage on ne peut pas garantir l'absence de boucle : on s'abstient.
    return false;
  }
}

export async function repairAndReload(options = {}) {
  const { reload = () => globalThis.location.reload(), ...resetOptions } = options;

  try {
    await resetPwa(resetOptions);
  } finally {
    reload();
  }
}
