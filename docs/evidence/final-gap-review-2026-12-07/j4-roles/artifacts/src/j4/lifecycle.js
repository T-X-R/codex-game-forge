/**
 * Listen for the next `ping` on a standard EventTarget.
 * Calls handler(event) with `this` set to target, at most once. The listener is
 * removed before delivery, including recursive dispatch. The returned dispose()
 * cancels an undelivered callback and may be called repeatedly, including after
 * delivery. The caller owns disposal when leaving before a ping arrives.
 * Single-thread-only: subscribe, dispatch and dispose on the target's event loop.
 * No gameplay dependencies; each call owns a separate listener.
 * @example
 * const target = new EventTarget();
 * const dispose = subscribeOnce(target, (event) => console.log(event.type));
 * target.dispatchEvent(new Event('ping'));
 * dispose(); // Also safe before delivery, or repeatedly.
 * @param {EventTarget} target
 * @param {(event: Event) => void} handler
 * @returns {() => void} Idempotent cancellation/release function.
 */
export function subscribeOnce(target, handler) {
  let active = true;
  function dispose() {
    if (!active) return;
    active = false;
    target.removeEventListener('ping', onPing);
  }
  function onPing(event) {
    dispose();
    handler.call(target, event);
  }
  target.addEventListener('ping', onPing);
  return dispose;
}
