import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseIncomeQuery } from "@/app/lib/dashboard/inputs/finance";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/income?from=&to=&academicYear=&source= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseIncomeQuery(new URL(request.url).searchParams);
  return json(await getServices().income.list(filter));
});

/** POST /api/dashboard/income */
export const POST = dashboardRoute(async (request) => {
  const income = await getServices().income.create(await readJsonObject(request));
  return created(income, `/api/dashboard/income/${income.id}`);
});
