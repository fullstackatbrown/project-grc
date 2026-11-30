import { formatCents } from "@/types/dashboard";
import type { FinanceTotals } from "./types";

type SummaryTilesProps = {
  totals: FinanceTotals;
  periodLabel: string;
  incomeCount: number;
  expenseCount: number;
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export default function SummaryTiles({ totals, periodLabel, incomeCount, expenseCount }: SummaryTilesProps) {
  const negative = (amount: number) => amount < 0;

  const tiles = [
    {
      label: "Total Income",
      value: formatCents(totals.income),
      subtitle: `${plural(incomeCount, "deposit")} · ${periodLabel}`,
      accent: "border-t-grc-teal",
      valueColor: "text-grc-navy",
    },
    {
      label: "Total Expenses",
      value: formatCents(totals.expenses),
      subtitle: `${plural(expenseCount, "expense")} · ${periodLabel}`,
      accent: "border-t-grc-navy",
      valueColor: "text-grc-navy",
    },
    {
      label: "Net",
      value: formatCents(totals.net),
      subtitle: `income minus expenses · ${periodLabel}`,
      accent: negative(totals.net) ? "border-t-grc-red" : "border-t-grc-teal",
      valueColor: negative(totals.net) ? "text-grc-red" : "text-[#1f8f98]",
    },
    {
      label: "Club Balance",
      value: formatCents(totals.balance),
      subtitle: "all time",
      accent: negative(totals.balance) ? "border-t-grc-red" : "border-t-grc-navy",
      valueColor: negative(totals.balance) ? "text-grc-red" : "text-grc-navy",
    },
  ];

  return (
    <section aria-label="Budget summary" className="mb-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className={`rounded-xl border border-t-[3px] border-grc-border/70 bg-white px-5.5 py-4 shadow-sm ${tile.accent}`}
        >
          <p className="text-[10px] font-semibold tracking-widest text-grc-muted uppercase">{tile.label}</p>
          <p className={`mt-2 font-serif text-2xl leading-none sm:text-[26px] ${tile.valueColor}`}>
            {tile.value}
          </p>
          <p className="mt-2 text-[11px] text-grc-muted">{tile.subtitle}</p>
        </div>
      ))}
    </section>
  );
}
