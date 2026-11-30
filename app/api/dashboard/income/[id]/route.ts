import { dashboardRoute, json, noContent, readJsonObject, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string }>;

/** GET /api/dashboard/income/{id} */
export const GET = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().income.get(id));
});

/** PATCH /api/dashboard/income/{id} */
export const PATCH = dashboardRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  return json(await getServices().income.update(id, await readJsonObject(request)));
});

/** DELETE /api/dashboard/income/{id} */
export const DELETE = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await getServices().income.remove(id);
  return noContent();
});
