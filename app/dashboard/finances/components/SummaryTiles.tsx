import { formatCents } from "@/types/dashboard";
import StatTile from "../../components/StatTile";
import { shortPeriodLabel, type Period } from "./period";
import type { FinanceTotals } from "./types";

export default function SummaryTiles({ totals, period }: { totals: FinanceTotals; period: Period }) {
  const negative = (amount: number) => amount < 0;
  const prefix = shortPeriodLabel(period);
  const total = period === "all" ? " total" : "";

  const tiles = [
    { label: `${prefix}${total} income`, value: formatCents(totals.income), valueColor: "text-grc-navy" },
    { label: `${prefix}${total} expenses`, value: formatCents(totals.expenses), valueColor: "text-grc-navy" },
    {
      label: `${prefix} net`,
      value: formatCents(totals.net),
      valueColor: negative(totals.net) ? "text-grc-red" : "text-grc-teal-ink",
    },
    {
      label: "Club balance",
      value: formatCents(totals.balance),
      valueColor: negative(totals.balance) ? "text-grc-red" : "text-grc-navy",
    },
  ];

  return (
    <section aria-label="Budget summary" className="mb-5 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <StatTile key={tile.label} label={tile.label} value={tile.value} valueClassName={tile.valueColor} edge={false} />
      ))}
    </section>
  );
}
