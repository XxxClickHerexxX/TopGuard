import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth, isPanelRole } from "./auth";

// After signing in, admins should land on their dashboard, not the homepage.
// The sign-in email link can only return to the site's main address (Supabase Site URL), so we remember
// that a login was started and finish the trip here.
const KEY = "tunedout.loginStarted";
const MAX_AGE_MS = 60 * 60 * 1000; // the email code is valid for an hour

export function markLoginStarted() {
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* storage unavailable */ }
}

function loginPending(): boolean {
  try {
    const t = Number(localStorage.getItem(KEY));
    return !!t && Date.now() - t < MAX_AGE_MS;
  } catch { return false; }
}

function clearLogin() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }

/** Returning from the email link carries auth data in the address (#access_token=… or ?code=…). */
/** Read once at page load: Supabase removes these from the address right after reading them. */
let cameFromAuthLink = /access_token=|refresh_token=|type=magiclink|type=signup/.test(window.location.hash)
  || /[?&]code=/.test(window.location.search);

/** Mounted once inside the router. Sends a freshly signed-in admin to /dashboard. */
export function AfterLogin() {
  const { session, profile, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    if (!session || loading || !profile) return;
    const isAdmin = isPanelRole(profile.role);
    if (!isAdmin) { clearLogin(); return; }
    const onPublicPage = !(pathname.startsWith("/s/") || pathname.startsWith("/schools") || pathname.startsWith("/meetings"));
    if (onPublicPage && (loginPending() || cameFromAuthLink)) {
      clearLogin(); cameFromAuthLink = false;
      navigate("/dashboard", { replace: true });
    }
  }, [session, profile, loading, pathname, navigate]);
  return null;
}
