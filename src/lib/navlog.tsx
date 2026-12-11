import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "./auth";

// Diagnostics: remembers the last 40 page changes with the sign-in state at that moment,
// so a navigation problem can be read back on /status. Stays in this browser only.
const KEY = "tunedout.navlog";

export interface NavEntry { t: string; path: string; session: string; role: string; loading: boolean; note?: string }

export function readNavLog(): NavEntry[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function clearNavLog() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
export function logNav(e: Omit<NavEntry, "t">) {
  try {
    const list = readNavLog();
    list.push({ t: new Date().toLocaleTimeString(), ...e });
    localStorage.setItem(KEY, JSON.stringify(list.slice(-40)));
  } catch { /* storage unavailable */ }
}

/** Mounted once inside the router. */
export function NavLogger() {
  const { pathname, search, hash } = useLocation();
  const { session, profile, loading } = useAuth();
  useEffect(() => {
    logNav({ path: pathname + search + (hash ? " " + hash.slice(0, 30) : ""), session: session?.user.email ?? "none",
      role: profile?.role ?? "none", loading });
  }, [pathname, search, hash, session, profile, loading]);
  return null;
}
