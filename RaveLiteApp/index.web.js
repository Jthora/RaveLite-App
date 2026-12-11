/**
 * Entry point for the web build (see webpack.config.js). The Android
 * entry is index.js; this one has no notification handlers and no boot
 * task, because a web page has neither.
 */
import {AppRegistry} from 'react-native';

import App from './App';
import {name as appName} from './app.json';
import {startWebKeepAwake} from './src/web/keepAwake';

AppRegistry.registerComponent(appName, () => App);
AppRegistry.runApplication(appName, {
  rootTag: document.getElementById('root'),
});

// Chimes sound only while the page is open, so the screen stays on while
// it is showing, the same as the Android app.
startWebKeepAwake();

if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
