export async function updatePwa(serviceWorker) {
  if (!serviceWorker) {
    throw new Error("Ce navigateur ne prend pas en charge les mises a jour PWA.");
  }
  const registration = await serviceWorker.getRegistration();
  if (!registration) {
    throw new Error("Aucune PWA enregistree. La mise a jour est disponible dans la version de production.");
  }

  if (!registration.waiting) {
    await registration.update();
    const worker = registration.installing;
    if (worker) {
      await new Promise((resolve, reject) => {
        const onStateChange = () => {
          if (worker.state === 'installed' || worker.state === 'activated') {
            worker.removeEventListener('statechange', onStateChange);
            resolve();
          } else if (worker.state === 'redundant') {
            worker.removeEventListener('statechange', onStateChange);
            reject(new Error("L'installation de la mise a jour a echoue."));
          }
        };
        worker.addEventListener('statechange', onStateChange);
        onStateChange();
      });
    }
  }

  if (!registration.waiting) {
    return false;
  }
  registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}
