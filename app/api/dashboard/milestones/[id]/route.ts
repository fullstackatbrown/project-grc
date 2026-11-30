import { dashboardRoute, json, noContent, readJsonObject, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string }>;

/** GET /api/dashboard/milestones/{id} */
export const GET = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().milestones.get(id));
});

/** PATCH /api/dashboard/milestones/{id}: "Mark Done" is {"status":{"kind":"completed"}}. */
export const PATCH = dashboardRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  return json(await getServices().milestones.update(id, await readJsonObject(request)));
});

/** DELETE /api/dashboard/milestones/{id} */
export const DELETE = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await getServices().milestones.remove(id);
  return noContent();
});
