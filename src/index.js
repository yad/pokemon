import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ThemeProvider as LegacyThemeProvider } from '@mui/styles';
import CssBaseline from '@mui/material/CssBaseline';
import './index.css';
import App from './App';
import PwaStatus from './components/PwaStatus';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import reportWebVitals from './reportWebVitals';
import { loadNotificationSettings } from './core/Notifications.mjs';

const theme = createTheme({
  palette: {
    primary: { main: '#c62828' },
    secondary: { main: '#f0a52b' },
    background: { default: '#f6f7fb', paper: '#ffffff' },
    text: { primary: '#1e293b', secondary: '#64748b' },
  },
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", sans-serif',
    button: { fontWeight: 700, textTransform: 'none' },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #e8ebf1',
          boxShadow: '0 8px 24px rgba(30, 41, 59, 0.06)',
        },
      },
    },
  },
});

const root = createRoot(document.getElementById('root'));
root.render(<React.StrictMode><BrowserRouter><ThemeProvider theme={theme}><LegacyThemeProvider theme={theme}><CssBaseline /><PwaStatus /><App /></LegacyThemeProvider></ThemeProvider></BrowserRouter></React.StrictMode>);

// Signale au garde-fou d'index.html que l'application a bien démarré.
window.pokeAppBooted = true;

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
const notifyPwaStatus = (status) => {
  window.dispatchEvent(new CustomEvent('pwa-status', { detail: { status } }));
};

serviceWorkerRegistration.register({
  onProgress: notifyPwaStatus,
  onSuccess: () => notifyPwaStatus('ready'),
  onUpdate: () => notifyPwaStatus('update'),
  onError: (status = 'error') => notifyPwaStatus(status),
});

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

let notificationSettings = loadNotificationSettings();
let notificationSyncInterval = null;
let notificationRegistration = null;

const getNotificationWorker = () => {
  if (!('serviceWorker' in navigator)) {
    return null;
  }
  return navigator.serviceWorker.controller || notificationRegistration?.active || null;
};

const postToNotificationWorker = message => {
  const worker = getNotificationWorker();
  if (!worker) {
    return false;
  }
  try {
    worker.postMessage(message);
    return true;
  } catch (error) {
    console.warn('Unable to sync notifications with service worker:', error);
    return false;
  }
};

const postNotificationSettings = settings => postToNotificationWorker({
  type: 'NOTIFICATION_SETTINGS',
  settings,
});

const syncSave = () => postToNotificationWorker({
  type: 'STORAGE_SAVE',
  storage: localStorage.getItem('pkmn-save'),
  baseUrl: window.location.origin,
  timestamp: Date.now(),
  notificationSettings,
});

const stopNotifications = () => {
  if (notificationSyncInterval !== null) {
    clearInterval(notificationSyncInterval);
    notificationSyncInterval = null;
  }
};

const registerNotifications = () => {
  if (
    !('serviceWorker' in navigator) ||
    notificationSyncInterval !== null ||
    !notificationSettings.enabled ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return;
  }

  navigator.serviceWorker.ready.
    then((registration) => {
      notificationRegistration = registration;
      if (
        notificationSyncInterval !== null ||
        !notificationSettings.enabled ||
        Notification.permission !== 'granted'
      ) {
        return;
      }
      postNotificationSettings(notificationSettings);
      syncSave();
      notificationSyncInterval = setInterval(syncSave, 30000);
    }).
    catch((error) => {
      console.error('Unable to register notification synchronization:', error);
    });
};

const syncNotificationSettings = settings => {
  notificationSettings = settings;
  postNotificationSettings(settings);
  if (settings.enabled) {
    registerNotifications();
  } else {
    stopNotifications();
  }
};

window.addEventListener('notification-settings-changed', event => {
  syncNotificationSettings(event.detail);
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(registration => {
    notificationRegistration = registration;
    postNotificationSettings(notificationSettings);
    if (notificationSettings.enabled) {
      registerNotifications();
    }
  }).catch(error => {
    console.error('Unable to prepare notification settings:', error);
  });
}
