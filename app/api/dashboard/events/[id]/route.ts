import { dashboardRoute, json, noContent, readJsonObject, type RouteParams } from "@/app/lib/api/http";
import { getServices } from "@/app/lib/dashboard/services";

type Context = RouteParams<{ id: string }>;

/** GET /api/dashboard/events/{id} */
export const GET = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  return json(await getServices().events.get(id));
});

/** PATCH /api/dashboard/events/{id}: attendance changes go through /attendees instead. */
export const PATCH = dashboardRoute<Context>(async (request, { params }) => {
  const { id } = await params;
  return json(await getServices().events.update(id, await readJsonObject(request)));
});

/** DELETE /api/dashboard/events/{id}: linked expenses keep existing, unlinked. */
export const DELETE = dashboardRoute<Context>(async (_request, { params }) => {
  const { id } = await params;
  await getServices().events.remove(id);
  return noContent();
});
