import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import PieChart from "../PieChart";
import type { BudgetSummary } from "./types";
import { calculatePercentage, clampPercentage, formatCurrency } from "./utils";

interface BudgetSnapshotCardProps {
    budget: BudgetSummary;
}

export function BudgetSnapshotCard({ budget }: BudgetSnapshotCardProps) {
    const expenses = budget.categories.reduce((total, category) => total + category.spent, 0);
    const remaining = budget.income - expenses;
    const spentPct = calculatePercentage(expenses, budget.income);
    const overspent = remaining < 0;
    const totals = [
        { label: `${budget.period} income`, value: formatCurrency(budget.income), className: "text-grc-navy" },
        { label: `${budget.period} spent`, value: formatCurrency(expenses), className: "text-grc-navy" },
        {
            label: "Remaining",
            value: formatCurrency(remaining),
            className: overspent ? "text-grc-red" : "text-grc-teal-ink",
        },
    ];

    return (
        <Card title="Budget snapshot" action={<CardLink href="/dashboard/finances">View all</CardLink>}>
            <div className="p-5">
                <div className="mb-4 grid grid-cols-3 gap-4">
                    {totals.map((total) => (
                        <div key={total.label}>
                            <p className="text-xs font-bold text-grc-muted">{total.label}</p>
                            <p className={`mt-1 text-lg font-bold tabular-nums ${total.className}`}>{total.value}</p>
                        </div>
                    ))}
                </div>

                <div>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-grc-text">Share of income spent</span>
                        <span className="font-bold text-grc-navy tabular-nums">{spentPct}%</span>
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Share of income spent"
                        aria-valuenow={spentPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 w-full overflow-hidden rounded-full bg-grc-bg"
                    >
                        <div
                            className={`h-full rounded-full ${overspent ? "bg-grc-red" : "bg-grc-teal"}`}
                            style={{ width: `${clampPercentage(spentPct)}%` }}
                        />
                    </div>
                </div>
            </div>
            <div className="border-t border-grc-border">
                {budget.categories.length === 0 ? (
                    <EmptyState>No spending recorded this academic year.</EmptyState>
                ) : (
                    <PieChart
                        slices={budget.categories.map(({ id, label, spent, color }) => ({
                            key: id,
                            label,
                            value: Math.round(spent * 100),
                            color,
                        }))}
                        valueFormat="cents"
                        ariaLabel={`${budget.period} spending by category`}
                    />
                )}
            </div>
        </Card>
    );
}
