declare const brand: unique symbol;

export type Brand<T, B extends string> = T & { readonly [brand]: B };

export type Success<T> = { readonly ok: true; readonly value: T };
export type Failure = { readonly ok: false; readonly error: string };
export type Result<T> = Success<T> | Failure;

export const ok = <T>(value: T): Success<T> => ({ ok: true, value });
export const err = (error: string): Failure => ({ ok: false, error });

export function assertNever(value: never): never {
  throw new Error(`Unhandled variant: ${JSON.stringify(value)}`);
}

export function parseNonEmptyString(input: unknown, label: string): Result<string> {
  if (typeof input !== "string") return err(`${label} must be a string`);
  const trimmed = input.trim();
  return trimmed ? ok(trimmed) : err(`${label} must not be empty`);
}

export function parseOptionalString(input: unknown): Result<string | null> {
  if (input === null || input === undefined) return ok(null);
  if (typeof input !== "string") return err("expected a string");
  const trimmed = input.trim();
  return ok(trimmed || null);
}

export function parseOneOf<const T extends string>(
  options: readonly T[],
  input: unknown,
  label: string,
): Result<T> {
  return typeof input === "string" && (options as readonly string[]).includes(input)
    ? ok(input as T)
    : err(`${label} must be one of ${options.join(", ")}; got ${JSON.stringify(input)}`);
}

export function parseBoolean(input: unknown): Result<boolean> {
  if (input === null || input === undefined || input === "") return ok(false);
  if (typeof input === "boolean") return ok(input);
  if (input === "true") return ok(true);
  if (input === "false") return ok(false);
  return err(`expected a boolean; got ${JSON.stringify(input)}`);
}

function toFiniteNumber(input: unknown): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (typeof input === "string" && input.trim() !== "") {
    const n = Number(input);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export type MemberId = Brand<string, "MemberId">;
export type IndustryId = Brand<string, "IndustryId">;
export type ClientId = Brand<string, "ClientId">;
export type EngagementId = Brand<string, "EngagementId">;
export type EventId = Brand<string, "EventId">;
export type IncomeId = Brand<string, "IncomeId">;
export type ExpenseId = Brand<string, "ExpenseId">;
export type MilestoneId = Brand<string, "MilestoneId">;

function idParser<T extends Brand<string, string>>(label: string) {
  return (input: unknown): Result<T> => {
    const parsed = parseNonEmptyString(input, label);
    return parsed.ok ? ok(parsed.value as T) : parsed;
  };
}

export const parseMemberId = idParser<MemberId>("MemberId");
export const parseIndustryId = idParser<IndustryId>("IndustryId");
export const parseClientId = idParser<ClientId>("ClientId");
export const parseEngagementId = idParser<EngagementId>("EngagementId");
export const parseEventId = idParser<EventId>("EventId");
export const parseIncomeId = idParser<IncomeId>("IncomeId");
export const parseExpenseId = idParser<ExpenseId>("ExpenseId");
export const parseMilestoneId = idParser<MilestoneId>("MilestoneId");

export type Cents = Brand<number, "Cents">;

export function parseCents(input: unknown): Result<Cents> {
  const n = toFiniteNumber(input);
  return n !== null && Number.isSafeInteger(n) ? ok(n as Cents) : err(`Cents must be an integer; got ${JSON.stringify(input)}`);
}

export function dollarsToCents(input: unknown): Result<Cents> {
  const n = toFiniteNumber(input);
  return n === null ? err(`amount must be a number; got ${JSON.stringify(input)}`) : ok(Math.round(n * 100) as Cents);
}

export function parsePositiveDollars(input: unknown): Result<Cents> {
  const cents = dollarsToCents(input);
  if (!cents.ok) return cents;
  return cents.value > 0 ? cents : err("amount must be greater than zero");
}

export const ZERO_CENTS = 0 as Cents;

export const addCents = (a: Cents, b: Cents): Cents => (a + b) as Cents;
export const subtractCents = (a: Cents, b: Cents): Cents => (a - b) as Cents;
export const sumCents = (amounts: readonly Cents[]): Cents => amounts.reduce(addCents, ZERO_CENTS);

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatCents = (amount: Cents): string => usd.format(amount / 100);

export type ISODate = Brand<string, "ISODate">;
export type YearMonth = Brand<string, "YearMonth">;

const pad = (n: number, width = 2) => String(n).padStart(width, "0");

function isRealDate(year: number, month: number, day: number): boolean {
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function parseISODate(input: unknown): Result<ISODate> {
  if (typeof input !== "string") return err(`date must be a string; got ${JSON.stringify(input)}`);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match || !isRealDate(Number(match[1]), Number(match[2]), Number(match[3]))) {
    return err(`date must be a real YYYY-MM-DD date; got ${JSON.stringify(input)}`);
  }
  return ok(match[0] as ISODate);
}

export function parseYearMonth(input: unknown): Result<YearMonth> {
  if (typeof input !== "string") return err(`month must be a string; got ${JSON.stringify(input)}`);
  const match = /^(\d{4})-(\d{2})$/.exec(input.trim());
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) {
    return err(`month must be YYYY-MM; got ${JSON.stringify(input)}`);
  }
  return ok(match[0] as YearMonth);
}

export function isoDateFromDate(date: Date): ISODate {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` as ISODate;
}

export const todayISODate = (): ISODate => isoDateFromDate(new Date());

export function isoDateFromParts(year: number, month: number, day: number): ISODate {
  return isoDateFromDate(new Date(year, month - 1, day));
}

export const yearMonthOf = (date: ISODate): YearMonth => date.slice(0, 7) as YearMonth;

export function dateParts(date: ISODate): { year: number; month: number; day: number } {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day };
}

export type Percent = Brand<number, "Percent">;

export function parsePercent(input: unknown): Result<Percent> {
  const n = toFiniteNumber(input);
  return n !== null && Number.isInteger(n) && n >= 0 && n <= 100
    ? ok(n as Percent)
    : err(`percent must be an integer from 0 to 100; got ${JSON.stringify(input)}`);
}

export function percentOf(part: number, total: number): Percent {
  if (total <= 0) return 0 as Percent;
  return Math.min(100, Math.max(0, Math.round((part / total) * 100))) as Percent;
}

export type Email = Brand<string, "Email">;

export function parseEmail(input: unknown): Result<Email> {
  if (typeof input !== "string") return err(`email must be a string; got ${JSON.stringify(input)}`);
  const normalized = input.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    ? ok(normalized as Email)
    : err(`invalid email ${JSON.stringify(input)}`);
}

export function parseOptionalEmail(input: unknown): Result<Email | null> {
  if (input === null || input === undefined || (typeof input === "string" && input.trim() === "")) return ok(null);
  return parseEmail(input);
}

export type ClassYear = Brand<number, "ClassYear">;

export const MIN_CLASS_YEAR = 1950;
export const MAX_CLASS_YEAR = 2100;

export function parseClassYear(input: unknown): Result<ClassYear> {
  const n = toFiniteNumber(input);
  return n !== null && Number.isInteger(n) && n >= MIN_CLASS_YEAR && n <= MAX_CLASS_YEAR
    ? ok(n as ClassYear)
    : err(`class year must be an integer from ${MIN_CLASS_YEAR} to ${MAX_CLASS_YEAR}; got ${JSON.stringify(input)}`);
}

export const SEMESTER_TERMS = ["fall", "spring"] as const;
export type SemesterTerm = (typeof SEMESTER_TERMS)[number];

export type Semester = { readonly term: SemesterTerm; readonly year: number };

export function parseSemester(term: unknown, year: unknown): Result<Semester> {
  const parsedTerm = parseOneOf(SEMESTER_TERMS, term, "semester term");
  if (!parsedTerm.ok) return parsedTerm;
  const n = toFiniteNumber(year);
  if (n === null || !Number.isInteger(n) || n < MIN_CLASS_YEAR || n > MAX_CLASS_YEAR) {
    return err(`semester year must be a valid year; got ${JSON.stringify(year)}`);
  }
  return ok({ term: parsedTerm.value, year: n });
}

export function semesterOf(date: ISODate): Semester {
  const { year, month } = dateParts(date);
  return { term: month >= 7 ? "fall" : "spring", year };
}

export function compareSemesters(a: Semester, b: Semester): number {
  if (a.year !== b.year) return a.year - b.year;
  return a.term === b.term ? 0 : a.term === "spring" ? -1 : 1;
}
