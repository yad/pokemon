/* eslint-disable */

const isLocalhost = Boolean(
  window.location.hostname === 'localhost' ||
  window.location.hostname === '[::1]' ||
  window.location.hostname.match(
    /^127(?:\.(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)){3}$/
  )
);

export function register(config) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) {
    return;
  }

  const publicUrl = new URL(import.meta.env.BASE_URL, window.location.href);

  if (publicUrl.origin !== window.location.origin) return;

  window.addEventListener('load', () => {
    const swUrl = `${import.meta.env.BASE_URL}service-worker.js`;

    if (isLocalhost) {
      checkValidServiceWorker(swUrl, config);

      navigator.serviceWorker.ready.then(() => {
        console.log(
          'This web app is being served cache-first by a service worker.'
        );
      });
    } else {
      registerValidSW(swUrl, config);
    }
  });
}

function registerValidSW(swUrl, config) {
  config?.onProgress?.('checking');

  navigator.serviceWorker.register(swUrl)
    .then((registration) => {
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