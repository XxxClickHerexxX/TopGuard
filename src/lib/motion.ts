/** Panel motion helpers: page cross-fades, the light/dark switch with a circular reveal, and reduced-motion checks.
 *  All of it uses the browser's View Transitions API where it exists (Chrome, Edge, Safari 18+) and falls back to an
 *  instant change everywhere else, so nothing breaks on older browsers. */

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

type VT = { ready: Promise<void>; finished: Promise<void> };
type DocWithVT = Document & { startViewTransition?: (cb: () => void | Promise<void>) => VT };

// React Router renders a navigation inside React.startTransition, so flushSync can't force it: the browser would
// take the "new" snapshot before the new page exists (old page fades into itself, then the page jumps).
// Instead the transition waits until the Shell reports that the new page has rendered (or 500 ms at most).
let pageRendered: (() => void) | null = null;
/** Called by the Shell (in a layout effect) every time the page path changes. */
export function notifyPageRendered() { const r = pageRendered; pageRendered = null; r?.(); }
export function navigateWithTransition(navigate: (to: string) => void, to: string) {
  const doc = document as DocWithVT;
  if (!doc.startViewTransition || reducedMotion()) { navigate(to); return; }
  pageRendered?.();                                   // a click while another page change is still running
  doc.startViewTransition(() => new Promise<void>((resolve) => {
    const t = window.setTimeout(() => { if (pageRendered === done) pageRendered = null; resolve(); }, 500);
    const done = () => { clearTimeout(t); resolve(); };
    pageRendered = done;
    navigate(to);
  }));
}

// ---------- Light / dark ----------
export type PanelTheme = "light" | "dark";
const KEY = "fokusda.panelTheme";

export function storedTheme(): PanelTheme {
  // A saved choice wins; otherwise follow the device's appearance (Apple HIG, Dark Mode: respect the system setting).
  try { const v = localStorage.getItem(KEY); if (v === "dark" || v === "light") return v; } catch { /* private window */ }
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyTheme(t: PanelTheme) {
  document.documentElement.dataset.panelTheme = t;
  try { localStorage.setItem(KEY, t); } catch { /* private window: theme just isn't remembered */ }
}

/** Switches the theme with a circle that grows from the button that was pressed. */
export function toggleTheme(from: PanelTheme, x: number, y: number): PanelTheme {
  const next: PanelTheme = from === "dark" ? "light" : "dark";
  const doc = document as DocWithVT;
  if (!doc.startViewTransition || reducedMotion()) { applyTheme(next); return next; }
  const root = document.documentElement;
  root.classList.add("theme-vt");
  const t = doc.startViewTransition(() => applyTheme(next));
  t.ready.then(() => {
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 650, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" });
  }).catch(() => undefined);
  t.finished.finally(() => root.classList.remove("theme-vt"));
  return next;
}
