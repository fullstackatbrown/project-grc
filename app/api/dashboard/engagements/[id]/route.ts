import { dashboardRoute, json, noContent, readJsonObject, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string }>;

/** GET /api/dashboard/engagements/{id} */
export const GET = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().engagements.get(id));
});

/** PATCH /api/dashboard/engagements/{id} */
export const PATCH = dashboardRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  return json(await getServices().engagements.update(id, await readJsonObject(request)));
});

/** DELETE /api/dashboard/engagements/{id}: linked events keep existing, unlinked. */
export const DELETE = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await getServices().engagements.remove(id);
  return noContent();
});
