import { requireDashboardAccess } from "@/app/lib/auth/dashboard-access";
import { badRequest, isDashboardError, type DashboardErrorCode } from "@/app/lib/dashboard/errors";
import { isPlainObject, type JsonObject } from "@/app/lib/dashboard/inputs/fields";

export type ApiErrorCode = DashboardErrorCode | "internal_error";

const STATUS_BY_CODE: Readonly<Record<DashboardErrorCode, number>> = {
  bad_request: 400,
  validation_error: 400,
  unauthorized: 401,
  not_found: 404,
  conflict: 409,
};

const NO_STORE = { "Cache-Control": "no-store" } as const;

/** 200 (or another status) with `{ data }`. */
export function json<T>(data: T, status = 200): Response {
  return Response.json({ data }, { status, headers: NO_STORE });
}

/** 201 with `{ data }` and a Location header pointing at the new resource. */
export function created<T>(data: T, location: string): Response {
  return Response.json({ data }, { status: 201, headers: { ...NO_STORE, Location: location } });
}

/** 204, no body. */
export function noContent(): Response {
  return new Response(null, { status: 204, headers: NO_STORE });
}

/** Turns anything thrown into the error envelope. Unexpected errors are logged and hidden. */
export function errorResponse(error: unknown): Response {
  if (isDashboardError(error)) {
    const body = {
      error: {
        code: error.code,
        message: error.message,
        ...(error.fields ? { fields: error.fields } : {}),
        ...(error.details ? { details: error.details } : {}),
      },
    };
    return Response.json(body, { status: STATUS_BY_CODE[error.code], headers: NO_STORE });
  }
  console.error("[dashboard api] unexpected error", error);
  const code: ApiErrorCode = "internal_error";
  return Response.json({ error: { code, message: "Something went wrong" } }, { status: 500, headers: NO_STORE });
}

/** Reads the body as a JSON object; anything else (empty, invalid JSON, an array) is a 400. */
export async function readJsonObject(request: Request): Promise<JsonObject> {
  const text = await request.text();
  if (!text.trim()) throw badRequest("Request body must be a JSON object");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw badRequest("Request body is not valid JSON");
  }
  if (!isPlainObject(body)) throw badRequest("Request body must be a JSON object");
  return body;
}

const READ_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Wraps a route handler: checks dashboard access (write access for anything but
 * GET/HEAD/OPTIONS), then runs the handler and converts thrown errors to responses.
 *
 * Use it for every export in app/api/dashboard/**:
 *   export const GET = dashboardRoute(async (request) => json(await services.members.list(...)));
 */
export function dashboardRoute<Context = unknown>(
  handler: (request: Request, context: Context) => Promise<Response>,
): (request: Request, context: Context) => Promise<Response> {
  return async (request, context) => {
    try {
      await requireDashboardAccess(request, { write: !READ_METHODS.has(request.method) });
      return await handler(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

/** The second argument Next 16 passes to a route handler under a dynamic segment. */
export type RouteParams<Params extends Record<string, string>> = { params: Promise<Params> };
