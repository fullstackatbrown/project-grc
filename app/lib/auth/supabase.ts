import { createClient } from "@supabase/supabase-js";

export const DASHBOARD_SESSION_COOKIE = "grc-dashboard-session";

export function createAuthClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("[dashboard auth] Set SUPABASE_URL and SUPABASE_SECRET_KEY");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getAccessToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;

  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${DASHBOARD_SESSION_COOKIE}=`));
  return cookie?.slice(DASHBOARD_SESSION_COOKIE.length + 1) || null;
}
