import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Profile } from "./types";

interface AuthState { session: Session | null; profile: Profile | null; loading: boolean; reload: () => void }
const Ctx = createContext<AuthState>({ session: null, profile: null, loading: true, reload: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const [checked, setChecked] = useState(false);   // first session lookup finished

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecked(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!checked) return;
    (async () => {
      setLoading(true);
      if (!session) { setProfile(null); setLoading(false); return; }
      const { data } = await supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle();
      if (!cancelled) { setProfile((data as Profile) ?? null); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [session, tick, checked]);

  return <Ctx.Provider value={{ session, profile, loading, reload: () => setTick((t) => t + 1) }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
export const signOut = () => supabase.auth.signOut();

/** Who can use the panel: the platform owner, school admins, and teachers (a smaller teacher area). */
export const isPanelRole = (role?: string | null) =>
  role === "platform_owner" || role === "admin" || role === "principal" || role === "deputy" || role === "teacher" || role === "security" || role === "reception";
/** Principal and IT admin manage the whole school (zone, apps, phones, staff). */
export const isSchoolAdmin = (role?: string | null) => role === "platform_owner" || role === "admin" || role === "principal";
/** School leadership: the admins plus the deputy director, who sees the whole school but does no setup. */
export const isSchoolLead = (role?: string | null) => isSchoolAdmin(role) || role === "deputy";

/** Where "Dashboard" goes for each panel role. */
export function dashboardPath(role?: string | null, orgId?: string | null) {
  if (role === "platform_owner") return "/schools";
  if (role === "teacher") return `/s/${orgId}/teaching`;
  if (role === "security" || role === "reception") return `/s/${orgId}/early-leave`;
  return `/s/${orgId}/overview`;
}
