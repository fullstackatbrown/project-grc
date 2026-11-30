import type { Metadata } from "next";
import { connection } from "next/server";
import { clubToday } from "@/app/lib/dashboard/clock";
import { academicYearOf } from "@/app/lib/dashboard/derive";
import { getServices } from "@/app/lib/dashboard/services";
import FinancesView from "./components/FinancesView";
import { academicYearsOf } from "./components/period";

export const metadata: Metadata = { title: "Finances" };

export default async function DashboardFinancesPage() {
  await connection();

  const services = getServices();
  const [income, expenses, events, summary] = await Promise.all([
    services.income.list(),
    services.expenses.list(),
    services.events.list(),
    services.summary.get(),
  ]);

  return (
    <FinancesView
      initial={{ income, expenses, totals: summary.finances }}
      events={events.map(({ id, name }) => ({ id, name }))}
      academicYears={academicYearsOf([...income, ...expenses], [academicYearOf(clubToday())])}
    />
  );
}
