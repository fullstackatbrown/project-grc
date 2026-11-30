import { created, dashboardRoute, json, readJsonObject } from "@/app/lib/api/http";
import { parseExpenseQuery } from "@/app/lib/dashboard/inputs/finance";
import { getServices } from "@/app/lib/dashboard/services";

/** GET /api/dashboard/expenses?from=&to=&academicYear=&category=&eventId= */
export const GET = dashboardRoute(async (request) => {
  const filter = parseExpenseQuery(new URL(request.url).searchParams);
  return json(await getServices().expenses.list(filter));
});

/** POST /api/dashboard/expenses */
export const POST = dashboardRoute(async (request) => {
  const expense = await getServices().expenses.create(await readJsonObject(request));
  return created(expense, `/api/dashboard/expenses/${expense.id}`);
});
