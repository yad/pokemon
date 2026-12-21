/* eslint-disable */

import { claimAutoRepair, repairAndReload } from './pwaUpdate.mjs';

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '[::1]' ||
  window.location.hostname.match(
    /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/
  )
);

const UPDATE_CHECK_INTERVAL = 30 * 60 * 1000;
const UPDATE_CHECK_MIN_GAP = 60 * 1000;

let currentRegistration = null;
let lastUpdateCheck = 0;
let updateChecksInstalled = false;

// Une PWA installée reste souvent ouverte en arrière-plan sans jamais
// « naviguer » : Chrome ne revérifie alors pas le service worker. On force
// donc une vérification au retour au premier plan, au retour du réseau et
// périodiquement.
export function checkForUpdate({ force = false } = {}) {
  const now = Date.now();

  if (!currentRegistration || !navigator.onLine) return;
  if (!force && now - lastUpdateCheck < UPDATE_CHECK_MIN_GAP) return;

  lastUpdateCheck = now;
  currentRegistration.update().catch((error) => {
    console.warn('[PWA] Update check failed:', error);
  });
}

function installUpdateChecks() {
  if (updateChecksInstalled) return;
  updateChecksInstalled = true;

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkForUpdate();
  });
  window.addEventListener('online', () => checkForUpdate());
  setInterval(() => checkForUpdate(), UPDATE_CHECK_INTERVAL);
}

// Chunk introuvable (ancien déploiement purgé, cache corrompu…) : on répare
// automatiquement, une seule fois par minute pour éviter toute boucle.
function installSelfHeal() {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault?.();

    if (claimAutoRepair()) {
      console.warn('[PWA] Chunk loading failed, repairing…', event.payload);
      repairAndReload();
    }
  });
}

export function register(config) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return;
  }

  const publicUrl = new URL(import.meta.env.BASE_URL, window.location.href);

  if (publicUrl.origin !== window.location.origin) return;

  installSelfHeal();

  const start = () => {
    const swUrl = `${import.meta.env.BASE_URL}service-worker.js`;

    installUpdateChecks();

    if (isLocalhost) {
      checkValidServiceWorker(swUrl, config);
    } else {
      registerValidSW(swUrl, config);
    }
  };

  // Si « load » est déjà passé (script chargé tardivement), l'écouteur ne
  // se déclencherait jamais et le SW ne serait jamais enregistré.
  if (document.readyState === 'complete') {
    start();
  } else {
    window.addEventListener('load', start, { once: true });
  }
}

function registerValidSW(swUrl, config) {
  config?.onProgress?.('checking');

  navigator.serviceWorker.register(swUrl, { updateViaCache: 'none' })
    .then((registration) => {
      currentRegistration = registration;
      const observedWorkers = new WeakSet();

      const observeWorker = (worker) => {
        if (!worker || observedWorkers.has(worker)) return;

        observedWorkers.add(worker);

        const handleStateChange = () => {
          console.log('[PWA] Service worker state:', worker.state);

          if (worker.state === 'installing') {
            config?.onProgress?.('installing');
          }

          if (worker.state === 'installed') {
            if (navigator.serviceWorker.controller) {
              config?.onUpdate?.(registration);
            } else {
              config?.onSuccess?.(registration);
            }
          }

          if (worker.state === 'redundant') {
            console.error(
              '[PWA] Service worker installation failed or was replaced.'
            );

            if (registration.waiting) {
              config?.onUpdate?.(registration);
            } else {
              config?.onError?.(
                registration.active ? 'updateError' : 'error'
              );
            }
          }
        };

        worker.addEventListener('statechange', handleStateChange);
        handleStateChange();
      };

      registration.addEventListener('updatefound', () => {
        observeWorker(registration.installing);
      });

      if (registration.waiting) {
        config?.onUpdate?.(registration);
      } else if (registration.installing) {
        observeWorker(registration.installing);
      } else if (registration.active) {
        config?.onSuccess?.(registration);
      }
    })
    .catch((error) => {
      console.error('[PWA] Registration failed:', error);
      config?.onError?.();
    });
}

function checkValidServiceWorker(swUrl, config) {
  fetch(swUrl, {
    headers: { 'Service-Worker': 'script' },
  })
    .then((response) => {
      const contentType = response.headers.get('content-type');

      if (
        response.status === 404 ||
        (contentType && !contentType.includes('javascript'))
      ) {
        navigator.serviceWorker.ready.then((registration) => {
          registration.unregister().then(() => {
            window.location.reload();
          });
        });
      } else if (response.ok) {
        registerValidSW(swUrl, config);
      } else {
        config?.onError?.();
      }
    })
    .catch((error) => {
      console.error('[PWA] Service worker check failed:', error);
      config?.onError?.();
    });
}

export function unregister() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then((registration) => registration.unregister())
      .catch((error) => console.error(error.message));
  }
}