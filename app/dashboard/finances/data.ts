import { clubToday } from "@/app/lib/dashboard/clock";
import { academicYearOf } from "@/app/lib/dashboard/derive";
import { getServices } from "@/app/lib/dashboard/services";
import { academicYearsOf } from "./components/period";

export async function getFinancesPageData() {
  const services = getServices();
  const [income, expenses, events, summary] = await Promise.all([
    services.income.list(),
    services.expenses.list(),
    services.events.list(),
    services.summary.get(),
  ]);

  return {
    initial: { income, expenses, totals: summary.finances },
    events: events.map(({ id, name }) => ({ id, name })),
    academicYears: academicYearsOf([...income, ...expenses], [academicYearOf(clubToday())]),
  };
}
