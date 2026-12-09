"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

/**
 * Renders children directly under <body>. Section wrappers create their own
 * stacking context (relative z-10), which trapped fixed modals underneath the
 * header and WhatsApp button, so overlays must live outside them.
 */
export function Portal({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? createPortal(children, document.body) : null;
}
