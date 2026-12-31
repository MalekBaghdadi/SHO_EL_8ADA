/**
 * Keeps an installed app on the newest version by itself.
 *
 * It checks when the app opens and each time it comes back to the screen, because phones keep
 * apps in memory for days without reloading them. A new version starts right away if nothing
 * has been tapped yet, otherwise the next time the app is reopened, so it never interrupts.
 */
export function keepUpdated() {
  if (import.meta.env.DEV || !("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;

  let installed = !!sw.controller; // false on the very first visit, when there is nothing to replace
  let ready = false;
  let busy = false;

  const markBusy = () => {
    busy = true;
  };
  window.addEventListener("pointerdown", markBusy);
  window.addEventListener("keydown", markBusy);

  // Fires once the new version has downloaded completely and taken over.
  sw.addEventListener("controllerchange", () => {
    if (!installed) {
      installed = true;
      return;
    }
    ready = true;
    if (!busy) location.reload();
  });

  void sw
    .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
    .then((registration) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState !== "visible") return;
        if (ready) return location.reload();
        busy = false;
        registration.update().catch(() => {}); // offline: try again next time
      });
    })
    .catch(() => {}); // private mode or blocked: the site still works, just not offline
}
