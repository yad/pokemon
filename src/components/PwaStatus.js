import { useCallback, useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Snackbar from '@mui/material/Snackbar';
import { updatePwa } from '../pwaUpdate.mjs';

const PwaStatus = () => {
  const [status, setStatus] = useState('idle');
  const [online, setOnline] = useState(navigator.onLine);

  const reloadAfterUpdate = useRef(false);
  const externalStatusReceived = useRef(false);

  const requestUpdate = useCallback(() => {
    if (reloadAfterUpdate.current) return;

    if (!navigator.onLine) {
      setOnline(false);
      return;
    }

    reloadAfterUpdate.current = true;
    setStatus('updating');

    updatePwa(navigator.serviceWorker)
      .then((activated) => {
        if (!activated) {
          reloadAfterUpdate.current = false;
          setStatus('latest');
        }
      })
      .catch((error) => {
        console.error('[PWA] Update failed:', error);
        reloadAfterUpdate.current = false;
        setStatus('updateError');
      });
  }, []);

  useEffect(() => {
    let mounted = true;
    let installingWorker;
    let onStateChange;

    const onStatus = (event) => {
      externalStatusReceived.current = true;
      setStatus(event.detail.status);
    };

    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);

    const onControllerChange = () => {
      if (reloadAfterUpdate.current) {
        reloadAfterUpdate.current = false;
        window.location.reload();
      }
    };

    window.addEventListener('pwa-status', onStatus);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('pwa-update-request', requestUpdate);

    navigator.serviceWorker?.addEventListener(
      'controllerchange',
      onControllerChange
    );

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration()
        .then((registration) => {
          if (!mounted || externalStatusReceived.current) return;

          if (registration?.waiting) {
            setStatus('update');
          } else if (registration?.installing) {
            installingWorker = registration.installing;

            onStateChange = () => {
              if (!mounted || externalStatusReceived.current) return;

              if (installingWorker.state === 'installing') {
                setStatus('installing');
              } else if (installingWorker.state === 'installed') {
                setStatus(
                  navigator.serviceWorker.controller ? 'update' : 'ready'
                );
              } else if (installingWorker.state === 'redundant') {
                setStatus(
                  registration.active ? 'updateError' : 'error'
                );
              }
            };

            installingWorker.addEventListener(
              'statechange',
              onStateChange
            );

            onStateChange();
          } else if (registration?.active) {
            setStatus('ready');
          }
        })
        .catch((error) => {
          console.error('[PWA] Registration inspection failed:', error);

          if (mounted && !externalStatusReceived.current) {
            setStatus('error');
          }
        });
    }

    return () => {
      mounted = false;

      installingWorker?.removeEventListener(
        'statechange',
        onStateChange
      );

      window.removeEventListener('pwa-status', onStatus);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('pwa-update-request', requestUpdate);

      navigator.serviceWorker?.removeEventListener(
        'controllerchange',
        onControllerChange
      );
    };
  }, [requestUpdate]);

  const offline = !online;

  const visible = offline || [
    'checking',
    'installing',
    'updating',
    'update',
    'latest',
    'error',
    'updateError',
  ].includes(status);

  const isPreparing = !offline && [
    'checking',
    'installing',
    'updating',
  ].includes(status);

  if (!visible || !('serviceWorker' in navigator)) {
    return null;
  }

  const titleByStatus = {
    checking: 'Préparation du mode hors ligne',
    installing: 'Préparation du mode hors ligne',
    update: 'Mise à jour prête',
    updating: 'Mise à jour de l’application',
    latest: 'Application à jour',
    error: 'Mode hors ligne indisponible',
    updateError: 'Mise à jour impossible',
  };

  const messageByStatus = {
    checking: 'Vérification de la préparation pour une utilisation hors ligne…',
    installing: 'Téléchargement des ressources pour une utilisation hors ligne…',
    update: 'Une nouvelle version est téléchargée et prête à être activée.',
    updating: 'Recherche et téléchargement de la dernière version…',
    latest: 'Aucune nouvelle version disponible.',
    error: 'La mise en cache a échoué. L’application reste utilisable avec une connexion.',
    updateError: 'Impossible de rechercher ou d’activer la mise à jour. La version actuelle reste active.',
  };

  const title = offline ? 'Vous êtes hors ligne' : titleByStatus[status];

  const offlineMessage = navigator.serviceWorker.controller
    ? 'L’application utilise sa version enregistrée sur cet appareil. Les images Pokémon récemment consultées sont disponibles hors ligne.'
    : 'Le mode hors ligne n’a pas encore été préparé sur cet appareil.';

  const message = offline ? offlineMessage : messageByStatus[status];

  const severityByStatus = {
    error: 'error',
    updateError: 'error',
    checking: 'info',
    installing: 'info',
    updating: 'info',
    update: 'info',
    latest: 'success',
  };

  const severity = offline ? 'warning' : severityByStatus[status];

  const updateAction =
    status === 'update' && online ? (
      <Button
        color="inherit"
        size="small"
        onClick={requestUpdate}
      >
        Redémarrer
      </Button>
    ) : null;

  return (
    <Snackbar
      open
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      autoHideDuration={status === 'latest' ? 6000 : null}
      onClose={() => {
        if (status === 'latest') setStatus('ready');
      }}
      sx={{ top: { xs: 72, sm: 72 } }}
    >
      <Alert
        severity={severity}
        role="status"
        action={updateAction}
        sx={{ width: '100%', maxWidth: 680, boxSizing: 'border-box' }}
      >
        <AlertTitle>{title}</AlertTitle>
        {message}

        {isPreparing && (
          <LinearProgress
            aria-label="Préparation du mode hors ligne"
            sx={{
              mt: 1.5,
              height: 5,
              borderRadius: 3,
              '& .MuiLinearProgress-bar': {
                backgroundColor: '#c62828 !important',
              },
            }}
          />
        )}
      </Alert>
    </Snackbar>
  );
};

export default PwaStatus;