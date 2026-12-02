import { formatCents } from "@/types/dashboard";
import StatTile from "../../components/StatTile";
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
      label: "Total income",
      value: formatCents(totals.income),
      subtitle: `${plural(incomeCount, "deposit")} · ${periodLabel}`,
      accent: "border-t-grc-teal",
      valueColor: "text-grc-navy",
    },
    {
      label: "Total expenses",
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
      valueColor: negative(totals.net) ? "text-grc-red" : "text-grc-teal-ink",
    },
    {
      label: "Club balance",
      value: formatCents(totals.balance),
      subtitle: "all time",
      accent: negative(totals.balance) ? "border-t-grc-red" : "border-t-grc-navy",
      valueColor: negative(totals.balance) ? "text-grc-red" : "text-grc-navy",
    },
  ];

  return (
    <section aria-label="Budget summary" className="mb-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <StatTile
          key={tile.label}
          label={tile.label}
          value={tile.value}
          subtitle={tile.subtitle}
          accentClassName={tile.accent}
          valueClassName={tile.valueColor}
        />
      ))}
    </section>
  );
}
