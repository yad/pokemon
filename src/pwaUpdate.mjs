const INSTALL_TIMEOUT = 60000;

function waitForInstallation(registration, worker) {
  return new Promise((resolve, reject) => {
    if (!worker) {
      resolve(null);
      return;
    }

    let timeout;

    const cleanup = () => {
      worker.removeEventListener('statechange', onStateChange);
      clearTimeout(timeout);
    };

    const onStateChange = () => {
      if (worker.state === 'installed' ||
          worker.state === 'activated') {
        cleanup();
        resolve(worker);
      } else if (worker.state === 'redundant') {
        cleanup();
        reject(new Error(
          'Le nouveau service worker est devenu redundant. Vérifiez le précache Workbox.'
        ));
      }
    };

    timeout = setTimeout(() => {
      cleanup();
      reject(new Error(
        'Délai dépassé pendant l’installation du service worker.'
      ));
    }, INSTALL_TIMEOUT);

    worker.addEventListener('statechange', onStateChange);
    onStateChange();
  });
}

export async function updatePwa(serviceWorker) {
  if (!serviceWorker) {
    throw new Error('Ce navigateur ne prend pas en charge les mises à jour PWA.');
  }

  const registration = await serviceWorker.getRegistration();

  if (!registration) {
    throw new Error('Aucune PWA enregistrée.');
  }

  let worker = registration.waiting;

  if (!worker) {
    await registration.update();

    worker = registration.installing;

    if (worker) {
      await waitForInstallation(registration, worker);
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

  if (worker.state === 'activated') {
    return false;
  }

  return false;
}