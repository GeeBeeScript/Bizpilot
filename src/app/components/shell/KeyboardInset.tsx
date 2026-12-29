"use client";

import { useEffect } from "react";

/**
 * On phones the on-screen keyboard shrinks the *visual* viewport but not the layout one, so a
 * full-height shell keeps its old height and leaves a gap (plus the bottom tab bar) between the
 * keyboard and whatever you are typing in. While a text field has focus and the keyboard is up,
 * this sets `--app-h` to the visible height and `data-keyboard` on <html>; the shell sizes to it
 * and the bottom tab bar steps aside. Renders nothing.
 */
const KeyboardInset = () => {
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const root = document.documentElement;
    let raf = 0;

    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = document.activeElement as HTMLElement | null;
        const typing = !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
        // Pinch-zoom also shrinks the visual viewport; only treat it as a keyboard at scale 1
        const open = typing && Math.abs(vv.scale - 1) < 0.01 && root.clientHeight - vv.height > 120;
        if (open) {
          root.style.setProperty("--app-h", `${Math.round(vv.height)}px`);
          root.setAttribute("data-keyboard", "");
          // iOS scrolls the page up to reveal the field; the shell now fits, so undo that
          if (window.scrollY) window.scrollTo(0, 0);
        } else if (root.hasAttribute("data-keyboard")) {
          root.style.removeProperty("--app-h");
          root.removeAttribute("data-keyboard");
        }
      });
    };

    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("focusin", update);
    window.addEventListener("focusout", update);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("focusin", update);
      window.removeEventListener("focusout", update);
      root.style.removeProperty("--app-h");
      root.removeAttribute("data-keyboard");
    };
  }, []);
  return null;
};

export default KeyboardInset;
