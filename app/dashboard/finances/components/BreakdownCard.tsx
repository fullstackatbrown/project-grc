import { formatCents, type Cents } from "@/types/dashboard";
import Badge from "../../components/Badge";
import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";

type BreakdownCardProps = {
  title: string;
  badge?: string;
  rows: { label: string; amount: Cents }[];
  barClassName: string;
  emptyText: string;
};

export default function BreakdownCard({ title, badge, rows, barClassName, emptyText }: BreakdownCardProps) {
  const max = rows[0]?.amount || 1;

  return (
    <Card
      title={title}
      action={
        badge && (
<Badge tone="teal">{badge}</Badge>
        )
      }
    >
      <div className="px-5 py-4">
        {rows.length === 0 ? (
          <EmptyState>{emptyText}</EmptyState>
        ) : (
          <ul className="space-y-3">
            {rows.map((row) => (
              <li key={row.label}>
                <div className="mb-1 flex justify-between gap-3 text-[13px]">
                  <span>{row.label}</span>
                  <span className="text-grc-muted tabular-nums">{formatCents(row.amount)}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-sm bg-grc-surface">
                  <div
                    className={`h-1.5 rounded-sm transition-[width] duration-300 ${barClassName}`}
                    style={{ width: `${(row.amount / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
