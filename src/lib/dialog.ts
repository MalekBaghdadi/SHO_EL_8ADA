import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const open: symbol[] = []; // the last one is on top and is the only one listening

/** Focus moves in, Tab stays inside, Esc closes, and focus returns to where it was. */
export function useDialog(active: boolean, onClose: () => void): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!active) return;
    const me = Symbol();
    open.push(me);
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    // Keep the scrollbar's space, so the page behind doesn't jump sideways.
    const root = document.documentElement;
    if (open.length === 1) root.style.scrollbarGutter = window.innerWidth > root.clientWidth ? "stable" : "";
    root.classList.add("locked");

    const onKey = (e: KeyboardEvent) => {
      if (open.at(-1) !== me) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close.current();
      } else if (e.key === "Tab" && ref.current) {
        const items = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
        const first = items[0];
        const last = items.at(-1);
        const at = document.activeElement;
        if (!first || !last) e.preventDefault();
        else if (e.shiftKey && (at === first || at === ref.current)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && at === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      open.splice(open.indexOf(me), 1);
      if (!open.length) {
        root.classList.remove("locked");
        root.style.scrollbarGutter = "";
      }
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [active]);

  return ref;
}

/** Android's back button closes a sheet instead of leaving the screen under it. */
export function useBackCloses(active: boolean, onClose: () => void) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!active) return;
    let pushed = false;
    // Next tick, so React's double effect run in development doesn't push twice.
    const timer = setTimeout(() => {
      history.pushState({ sheet: true }, "");
      pushed = true;
    });
    const onPop = () => {
      pushed = false;
      close.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", onPop);
      if (pushed && (history.state as { sheet?: boolean } | null)?.sheet) history.back();
    };
  }, [active]);
}
