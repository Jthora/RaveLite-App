/**
 * Keep the screen on while the web app is showing, using the browser's
 * Screen Wake Lock. The browser drops the lock whenever the page is
 * hidden, so it is asked for again each time the page comes back.
 * Browsers without the API simply let the screen sleep.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export function startWebKeepAwake(): void {
  const g = globalThis as any;
  const doc = g.document;
  if (!doc || !g.navigator?.wakeLock) {
    return;
  }
  let lock: any = null;
  const request = async () => {
    if (doc.visibilityState !== 'visible' || lock) {
      return;
    }
    try {
      lock = await g.navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => {
        lock = null;
      });
    } catch {
      lock = null;
    }
  };
  doc.addEventListener('visibilitychange', request);
  // Some browsers grant the lock only after a tap.
  doc.addEventListener('pointerdown', request);
  request();
}
