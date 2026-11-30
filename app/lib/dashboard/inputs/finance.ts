import {
  EXPENSE_CATEGORIES,
  INCOME_SOURCES,
  parseEventId,
  parseISODate,
  parseNonEmptyString,
  parseOneOf,
  type Expense,
  type ISODate,
  type Income,
} from "@/types/dashboard";
import { academicYearRange, type DateRange } from "../derive";
import { badRequest } from "../errors";
import type { Draft, ExpenseFilter, IncomeFilter } from "../repository";
import { collect, parseNullableId, parsePositiveCents, required, type JsonObject, type Validated } from "./fields";
import { queryAcademicYear, queryDate, queryOneOf, readQuery } from "./query";

export const INCOME_FIELDS = ["description", "amount", "receivedOn", "source"] as const;
export const EXPENSE_FIELDS = ["description", "amount", "spentOn", "category", "eventId"] as const;
/** `kind` ("income" / "expense") is fixed by the endpoint. */
export const FINANCE_READ_ONLY = ["id", "kind"] as const;

/** Required: description, amount (integer cents > 0), receivedOn, source. */
export function parseIncome(body: JsonObject): Validated<Draft<Income>> {
  const fields = collect({
    description: required(body.description, "description", (v) => parseNonEmptyString(v, "description")),
    amount: required(body.amount, "amount", parsePositiveCents),
    receivedOn: required(body.receivedOn, "receivedOn", parseISODate),
    source: required(body.source, "source", (v) => parseOneOf(INCOME_SOURCES, v, "source")),
  });
  return fields.ok ? { ok: true, value: { kind: "income", ...fields.value } } : fields;
}

/** Required: description, amount (integer cents > 0), spentOn, category. Default: eventId null. */
export function parseExpense(body: JsonObject): Validated<Draft<Expense>> {
  const fields = collect({
    description: required(body.description, "description", (v) => parseNonEmptyString(v, "description")),
    amount: required(body.amount, "amount", parsePositiveCents),
    spentOn: required(body.spentOn, "spentOn", parseISODate),
    category: required(body.category, "category", (v) => parseOneOf(EXPENSE_CATEGORIES, v, "category")),
    eventId: parseNullableId(parseEventId)(body.eventId ?? null),
  });
  return fields.ok ? { ok: true, value: { kind: "expense", ...fields.value } } : fields;
}

/**
 * `academicYear=2026` means Jul 1 2026 – Jun 30 2027. It can't be combined with
 * from/to; from and to alone are each fine (open-ended range).
 */
export function resolveDateRange(query: { from?: ISODate; to?: ISODate; academicYear?: number }): {
  from?: ISODate;
  to?: ISODate;
} {
  const { from, to, academicYear } = query;
  if (academicYear !== undefined) {
    if (from !== undefined || to !== undefined) throw badRequest("Use either academicYear or from/to, not both");
    return academicYearRange(academicYear);
  }
  const range: { from?: ISODate; to?: ISODate } = {};
  if (from !== undefined) range.from = from;
  if (to !== undefined) range.to = to;
  return range;
}

/**
 * `GET /summary?academicYear=2026` or `?from=...&to=...` (both), or nothing for all time.
 * The range applies to the finance totals only.
 */
export function parseSummaryQuery(params: URLSearchParams): DateRange | null {
  const { from, to, academicYear } = readQuery(params, {
    from: queryDate,
    to: queryDate,
    academicYear: queryAcademicYear,
  });
  if (academicYear === undefined && from === undefined && to === undefined) return null;
  if (academicYear === undefined && (from === undefined || to === undefined)) {
    throw badRequest("Send both from and to, or academicYear, or neither");
  }
  const range = resolveDateRange({ from, to, academicYear }) as DateRange;
  if (range.from > range.to) throw badRequest("from must be on or before to");
  return range;
}

/** `GET /income?from=&to=&academicYear=&source=` */
export function parseIncomeQuery(params: URLSearchParams): IncomeFilter {
  const { from, to, academicYear, ...filter } = readQuery(params, {
    from: queryDate,
    to: queryDate,
    academicYear: queryAcademicYear,
    source: queryOneOf(INCOME_SOURCES, "source"),
  });
  return { ...filter, ...resolveDateRange({ from, to, academicYear }) };
}

/** `GET /expenses?from=&to=&academicYear=&category=&eventId=` */
export function parseExpenseQuery(params: URLSearchParams): ExpenseFilter {
  const { from, to, academicYear, ...filter } = readQuery(params, {
    from: queryDate,
    to: queryDate,
    academicYear: queryAcademicYear,
    category: queryOneOf(EXPENSE_CATEGORIES, "category"),
    eventId: parseEventId,
  });
  return { ...filter, ...resolveDateRange({ from, to, academicYear }) };
}
