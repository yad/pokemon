import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import MenuItem from '@mui/material/MenuItem';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import {
  loadNotificationSettings,
  saveNotificationSettings,
  normalizeNotificationSettings,
} from '../../core/Notifications.mjs';

const Settings = ({ trainer, trainers = [] }) => {
  const [config, setConfig] = useState(() => loadNotificationSettings());
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const permission = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;

  const persist = nextConfig => {
    const normalized = normalizeNotificationSettings(nextConfig);
    if (!saveNotificationSettings(normalized)) {
      setError('Impossible d’enregistrer les réglages de notifications dans ce navigateur.');
      return false;
    }
    setConfig(normalized);
    setError('');
    window.dispatchEvent(new CustomEvent('notification-settings-changed', { detail: normalized }));
    return true;
  };

  const handleEnabledChange = async event => {
    const enabled = event.target.checked;
    setMessage('');
    if (!enabled) {
      if (persist({ ...config, enabled: false })) {
        setMessage('Notifications désactivées.');
      }
      return;
    }
    if (!('serviceWorker' in navigator)) {
      setError('Les notifications nécessitent un service worker, indisponible dans ce navigateur.');
      return;
    }
    if (typeof Notification === 'undefined') {
      setError('Les notifications ne sont pas prises en charge par ce navigateur.');
      return;
    }
    if (Notification.permission === 'denied') {
      setError('La permission est refusée dans le navigateur. Modifie les paramètres du site pour l’autoriser.');
      return;
    }

    try {
      const nextPermission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();
      if (nextPermission !== 'granted') {
        persist({ ...config, enabled: false });
        setError('La permission de notification n’a pas été accordée. Active les notifications depuis les réglages du navigateur si tu changes d’avis.');
        return;
      }
      let { profiles } = config;
      if (profiles.length === 0 && trainer) {
        profiles = [trainer];
      }
      if (persist({ ...config, enabled: true, profiles })) {
        setMessage('Notifications activées. Tu peux choisir les profils et leur fréquence.');
      }
    } catch {
      setError('La demande de permission a échoué. Réessaie depuis les réglages du navigateur.');
    }
  };

  const toggleProfile = profile => {
    const profiles = config.profiles.includes(profile)
      ? config.profiles.filter(item => item !== profile)
      : [...config.profiles, profile];
    if (persist({ ...config, profiles })) {
      setMessage('Profils de notification mis à jour.');
    }
  };

  return (
    <Box sx={{ py: 2, px: { xs: 1, sm: 2 }, maxWidth: 720, mx: 'auto' }}>
      <Typography variant="h5" component="h1" fontWeight={700} gutterBottom>
        Réglages des notifications
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Les notifications sont désactivées par défaut. Tu devras autoriser les notifications dans ton navigateur lorsque tu actives cette option.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
      {permission === 'denied' && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          La permission est refusée dans le navigateur. Tu peux modifier ce choix dans les paramètres du site.
        </Alert>
      )}

      <FormControlLabel
        control={<Switch checked={config.enabled} onChange={handleEnabledChange} slotProps={{ input: { 'aria-label': 'Activer les notifications' } }} />}
        label="Activer les notifications"
        sx={{ mb: 2 }}
      />

      <Typography variant="h6" component="h2" gutterBottom>Profils à surveiller</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Choisis les profils dont les nouvelles rencontres doivent être signalées.
      </Typography>
      <FormGroup sx={{ mb: 3 }}>
        {trainers.map(item => (
          <FormControlLabel
            key={item.name}
            control={(
              <Checkbox
                checked={config.profiles.includes(item.name)}
                onChange={() => toggleProfile(item.name)}
                slotProps={{ input: { 'aria-label': `Notifier le profil ${item.name}` } }}
              />
            )}
            label={`${item.name}${item.name === trainer ? ' (profil actuel)' : ''}`}
          />
        ))}
      </FormGroup>
      {config.enabled && config.profiles.length === 0 && (
        <Alert severity="info" sx={{ mb: 2 }}>Sélectionne au moins un profil pour recevoir des notifications.</Alert>
      )}

      <TextField
        select
        fullWidth
        label="Fréquence des vérifications"
        value={config.frequency}
        onChange={event => {
          if (persist({ ...config, frequency: event.target.value })) {
            setMessage('Fréquence de notification mise à jour.');
          }
        }}
        helperText="Chaque Pokémon disponible a sa propre notification. Les vérifications ont lieu uniquement quand l’application est ouverte."
      >
        <MenuItem value="daily">Tous les jours</MenuItem>
        <MenuItem value="weekly">Chaque semaine</MenuItem>
      </TextField>
    </Box>
  );
};

export default Settings;
