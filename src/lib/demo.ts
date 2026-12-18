/**
 * Public demo workspace (/demo/u/…): the product UI with sample data, no account needed.
 * Pure helpers, safe on the server and the client.
 */
export const DEMO_BASE = "/demo";
export const DEMO_HOME = `${DEMO_BASE}/u/dashboard`;

/** Shown when the demo blocks a change that would need a real workspace */
export const DEMO_NOTE = "This is the demo workspace, so changes aren't saved.";

/** "/demo" when the pathname is inside the demo, otherwise "" */
export const demoBaseOf = (pathname: string | null | undefined) =>
  pathname === DEMO_BASE || pathname?.startsWith(`${DEMO_BASE}/`) ? DEMO_BASE : "";

/** Client-only check for code that runs in event handlers (no hooks there) */
export const isDemoPath = () =>
  typeof window !== "undefined" && demoBaseOf(window.location.pathname) !== "";

const isAppHref = (href: string) => href === "/u" || /^\/u[/?#]/.test(href);

/** Prefix product links ("/u/…") with the demo base; anything else passes through */
export const withBase = (base: string, href: string) => (base && isAppHref(href) ? base + href : href);
