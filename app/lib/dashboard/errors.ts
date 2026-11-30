export const DASHBOARD_ERROR_CODES = [
  "bad_request", //       400: malformed JSON, bad query string, unknown keys
  "validation_error", //  400: one or more fields are invalid (see `fields`)
  "unauthorized", //      401: no dashboard access
  "not_found", //         404: the resource named in the URL doesn't exist
  "conflict", //          409: duplicate, delete blocked, or action not allowed in the current state
] as const;
export type DashboardErrorCode = (typeof DASHBOARD_ERROR_CODES)[number];

/** Field name → message, for showing errors next to form inputs. */
export type FieldErrors = Readonly<Record<string, string>>;

export class DashboardError extends Error {
  override readonly name = "DashboardError";
  readonly code: DashboardErrorCode;
  readonly fields?: FieldErrors;
  readonly details?: Readonly<Record<string, unknown>>;

  constructor(
    code: DashboardErrorCode,
    message: string,
    extra: { fields?: FieldErrors; details?: Readonly<Record<string, unknown>> } = {},
  ) {
    super(message);
    this.code = code;
    if (extra.fields) this.fields = extra.fields;
    if (extra.details) this.details = extra.details;
  }
}

export function isDashboardError(error: unknown): error is DashboardError {
  return (
    error instanceof Error &&
    error.name === "DashboardError" &&
    (DASHBOARD_ERROR_CODES as readonly unknown[]).includes((error as { code?: unknown }).code)
  );
}

export const badRequest = (message: string) => new DashboardError("bad_request", message);

export const validationError = (fields: FieldErrors, message = "Some fields are invalid") =>
  new DashboardError("validation_error", message, { fields });

export const notFound = (resource: string, id: string) =>
  new DashboardError("not_found", `${resource} ${JSON.stringify(id)} not found`);

export const conflict = (message: string, details?: Readonly<Record<string, unknown>>) =>
  new DashboardError("conflict", message, details ? { details } : {});

export const unauthorized = (message = "Dashboard access required") => new DashboardError("unauthorized", message);
