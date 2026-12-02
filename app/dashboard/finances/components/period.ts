import { academicYearOf, transactionDate } from "@/app/lib/dashboard/derive";
import type { Transaction } from "@/types/dashboard";

export type Period = "all" | number;

export function periodLabel(period: Period): string {
  if (period === "all") return "All time";
  return `${period}–${String((period + 1) % 100).padStart(2, "0")}`;
}

export function shortPeriodLabel(period: Period): string {
  if (period === "all") return "All time";
  const twoDigits = (year: number) => String(year % 100).padStart(2, "0");
  return `AY ${twoDigits(period)}-${twoDigits(period + 1)}`;
}

export function academicYearsOf(transactions: readonly Transaction[], include: readonly number[] = []): number[] {
  const years = new Set([...include, ...transactions.map((t) => academicYearOf(transactionDate(t)))]);
  return [...years].sort((a, b) => b - a);
}
