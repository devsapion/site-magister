"use client";

import { useEffect } from "react";

/**
 * Locks the page while a dialog is open. The page scrollbar is hidden (its width given back as
 * padding so nothing shifts), leaving the dialog's own scroll area as the only scrollbar.
 */
export function usePageScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const scrollbar = window.innerWidth - html.clientWidth;
    const previous = { overflow: html.style.overflow, paddingRight: html.style.paddingRight };
    html.style.overflow = "hidden";
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;
    return () => {
      Object.assign(html.style, previous);
    };
  }, [locked]);
}
