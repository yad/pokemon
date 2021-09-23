import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';
import reportWebVitals from './reportWebVitals';

ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById('root')
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://cra.link/PWA
serviceWorkerRegistration.register();

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();

const registerNotifications = () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.
      then((registration) => {
        setInterval(() => registration.active.postMessage({
          "type": 'STORAGE_SAVE',
          "storage": localStorage.getItem("pkmn-save"),
          "baseUrl": window.location.origin,
          "timestamp": Date.now()
        }), 1000);
      }).
      catch((error) => {
        console.error(error.message);
      });

      // navigator.serviceWorker.ready.
      //   then(registration => registration.sync.register("sync")).
      //   then(() => console.log("Registered background sync")).
      //   catch(err => console.error("Error registering background sync", err));
  }
};

if (!('Notification' in window)) {
  console.error('Ce navigateur ne prend pas en charge la notification de bureau');
} else if (Notification.permission === 'granted') {
  registerNotifications();
} else if (Notification.permission !== 'denied') {
  Notification.requestPermission().then((permission) => {
    if (permission === 'granted') {
      registerNotifications();
    }
  })
}
