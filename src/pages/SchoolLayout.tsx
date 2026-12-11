import { createContext, useContext } from "react";
import { L } from "../site/i18n";
import { Outlet, useParams } from "react-router-dom";
import { supabase, check } from "../lib/supabase";
import { useAsync } from "../lib/useAsync";
import { Shell } from "../components/Shell";
import type { Organization } from "../lib/types";

type OrgCtx = Organization & { refresh: () => void };
const Ctx = createContext<OrgCtx | null>(null);
export const useOrg = () => { const o = useContext(Ctx); if (!o) throw new Error("No school loaded"); return o; };

export function SchoolLayout() {
  const { orgId } = useParams();
  const { data, error, reload } = useAsync(async () =>
    check(await supabase.from("organizations").select("*").eq("id", orgId).single()) as Organization, [orgId]);
  const counts = useAsync(async () => {
    const pending = (await supabase.from("devices").select("id", { count: "exact", head: true }).eq("org_id", orgId).eq("status", "pending")).count ?? 0;
    const alerts = (await supabase.from("open_issues").select("id", { count: "exact", head: true }).eq("org_id", orgId)
      .is("resolved_at", null).is("violation_id", null)).count ?? 0;
    return { pending, alerts };
  }, [orgId], 30_000);

  if (error) return <Shell><p className="error">{error}</p></Shell>;
  if (!data) return <Shell><p className="muted">{L("Loading…", "Yüklənir…", "Загрузка…")}</p></Shell>;
  return (
    <Ctx.Provider value={{ ...data, refresh: reload }}>
      <Shell org={data} pending={counts.data?.pending} alerts={counts.data?.alerts}><Outlet /></Shell>
    </Ctx.Provider>
  );
}
