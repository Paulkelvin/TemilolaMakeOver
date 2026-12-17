"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Keeps keyboard focus inside an open dialog and gives it back to whatever opened it.
 * While `active`: focus moves into the dialog, Tab / Shift+Tab wrap around its first
 * and last control, and on close focus returns to the previously focused element.
 * The dialog element should have tabIndex={-1} so it can take focus when it has no controls.
 */
export function useFocusTrap(active: boolean, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    const root = ref.current;
    if (!root) return;
    const previous = document.activeElement as HTMLElement | null;

    const focusables = () =>
      Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );

    // Move focus in on the next frame, not during the click or keypress that opened the
    // dialog. Otherwise pressing Enter on the opener lets the browser "press" whichever
    // control now has focus (the Close button) and the dialog shuts the instant it opens.
    const frame = requestAnimationFrame(() => {
      if (!root.contains(document.activeElement)) {
        (focusables()[0] ?? root).focus({ preventScroll: true });
      }
    });

    function onKey(e: KeyboardEvent) {
      if (e.key !== "Tab" || !root) return;
      const els = focusables();
      if (els.length === 0) {
        e.preventDefault();
        root.focus();
        return;
      }
      const first = els[0];
      const last = els[els.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && (current === first || !root.contains(current))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (current === last || !root.contains(current))) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      previous?.focus?.({ preventScroll: true });
    };
  }, [active, ref]);
}
