/* global globalThis */
/**
 * Plain JavaScript, because webpack swaps it in after choosing loaders.
 *
 * react-native-web has no BackHandler (it logs an error and does
 * nothing), so the web build swaps in this one (see webpack.config.js).
 * The Escape key does what Android's Back button does: the newest handler
 * runs first, and one that returns true stops the rest.
 */

const handlers = [];
let listening = false;

function listen() {
  const doc = globalThis.document;
  if (listening || !doc) {
    return;
  }
  listening = true;
  doc.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) {
      return;
    }
    for (let i = handlers.length - 1; i >= 0; i--) {
      if (handlers[i]()) {
        e.preventDefault();
        return;
      }
    }
  });
}

const BackHandler = {
  exitApp() {},
  addEventListener(_event, handler) {
    listen();
    handlers.push(handler);
    return {
      remove: () => {
        const at = handlers.lastIndexOf(handler);
        if (at >= 0) {
          handlers.splice(at, 1);
        }
      },
    };
  },
  removeEventListener(_event, handler) {
    const at = handlers.lastIndexOf(handler);
    if (at >= 0) {
      handlers.splice(at, 1);
    }
  },
};

export default BackHandler;
