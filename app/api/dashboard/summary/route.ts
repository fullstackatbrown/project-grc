import { dashboardRoute, json } from "@/app/lib/api/http";
import { parseSummaryQuery } from "@/app/lib/dashboard/inputs/finance";
import { getServices } from "@/app/lib/dashboard/services";

/**
 * GET /api/dashboard/summary?academicYear=2026 (or ?from=&to=, or nothing for all time).
 * The range applies to the finance totals; everything else is current.
 */
export const GET = dashboardRoute(async (request) => {
  const range = parseSummaryQuery(new URL(request.url).searchParams);
  return json(await getServices().summary.get(range));
});
