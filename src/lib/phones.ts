import { supabase } from "./supabase";

export type SyncReason = "schedule" | "settings" | "apps" | "device";

/** Wakes the school's phones in the background so they apply a change right away.
 *  Phones with the app open already got it instantly over the live connection; this reaches the rest.
 *  Best effort: never blocks or fails the save (works once Apple push is set up). */
export function syncPhones(orgId: string, reason: SyncReason) {
  supabase.functions.invoke("sync", { body: { org_id: orgId, reason } }).catch(() => undefined);
}
