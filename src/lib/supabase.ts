import { createClient } from "@supabase/supabase-js";

// Accepts the project URL with or without a trailing "/rest/v1/" (the Data API page shows it that way).
const url = (import.meta.env.SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const key = import.meta.env.SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const configError =
  !url || !key ? "Missing SUPABASE_URL or SUPABASE_PUBLISHABLE_KEY in the .env file (project root)." :
  key.startsWith("sb_secret_") ? "The publishable key in .env is a SECRET key. Use the sb_publishable_ key." : null;

export const supabase = createClient(url ?? "http://invalid", key ?? "invalid", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

/** Throws a readable error for any Supabase response with an error. */
export function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}
