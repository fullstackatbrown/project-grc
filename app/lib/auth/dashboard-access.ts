import { unauthorized } from "@/app/lib/dashboard/errors";

export type DashboardAccessRequest = {
  /** True for anything that changes data (POST, PUT, PATCH, DELETE). */
  readonly write: boolean;
};

/**
 * Gate for every /api/dashboard route. It is called in the
 * `dashboardRoute` wrapper in app/lib/api/http.ts so no route can skip it.
 *
 * STUB until dashboard authentication exists. Replace the body of
 * this function; nothing else needs to change. Throw `unauthorized()` to deny.
 *
 * - Development (`npm run dev`): everything is allowed.
 * - Production: everything is denied, unless DASHBOARD_AUTH_DISABLED=1 is set.
 */
export async function requireDashboardAccess(request: Request, access: DashboardAccessRequest): Promise<void> {
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.DASHBOARD_AUTH_DISABLED === "1") return;

  console.warn(
    `[dashboard api] denied ${access.write ? "write" : "read"} ${request.method} ${new URL(request.url).pathname}: ` +
      "dashboard authentication is not set up yet",
  );
  throw unauthorized();
}
