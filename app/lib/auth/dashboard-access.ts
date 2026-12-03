import { unauthorized } from "@/app/lib/dashboard/errors";
import { createAuthClient, getAccessToken } from "./supabase";

export type DashboardAccessRequest = {
  /** True for anything that changes data (POST, PUT, PATCH, DELETE). */
  readonly write: boolean;
};

/**
 * Gate for every /api/dashboard route. It is called in the
 * `dashboardRoute` wrapper in app/lib/api/http.ts so no route can skip it.
 *
 * The session cookie is HttpOnly and validated with Supabase for every API
 * request. Access is granted to any authenticated account; no email roles.
 */
export async function requireDashboardAccess(request: Request, access: DashboardAccessRequest): Promise<void> {
  const token = getAccessToken(request.headers.get("cookie"));
  if (token) {
    const { data, error } = await createAuthClient().auth.getUser(token);
    if (!error && data.user) return;
  }

  console.warn(
    `[dashboard api] denied ${access.write ? "write" : "read"} ${request.method} ${new URL(request.url).pathname}: ` +
      "no valid Supabase session",
  );
  throw unauthorized();
}
