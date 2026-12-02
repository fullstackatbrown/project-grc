import { formatCents, type Cents } from "@/types/dashboard";
import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import type { BudgetSnapshot } from "./types";
import { calculatePercentage, clampPercentage } from "./utils";

interface BudgetSnapshotCardProps {
    budget: BudgetSnapshot;
}

export function BudgetSnapshotCard({ budget }: BudgetSnapshotCardProps) {
    const money = (amount: number) => formatCents(amount as Cents);
    const spentPct = calculatePercentage(budget.expenses, budget.income);
    const overspent = budget.net < 0;

    const totals = [
        { label: `${budget.period} income`, value: money(budget.income), className: "text-grc-navy" },
        { label: `${budget.period} spent`, value: money(budget.expenses), className: "text-grc-navy" },
        { label: "Remaining", value: money(budget.net), className: overspent ? "text-grc-red" : "text-grc-teal-ink" },
    ];

    return (
        <Card title="Budget snapshot" action={<CardLink href="/dashboard/finances">View all</CardLink>}>
            <div className="p-5">
                <div className="mb-4 grid grid-cols-3 gap-4 border-b border-grc-border pb-4">
                    {totals.map((total) => (
                        <div key={total.label}>
                            <p className="text-xs font-bold text-grc-muted">{total.label}</p>
                            <p className={`mt-1 text-lg font-bold tabular-nums ${total.className}`}>{total.value}</p>
                        </div>
                    ))}
                </div>

                <div className="mb-5">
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

                {budget.categories.length === 0 ? (
                    <EmptyState>No spending recorded this academic year.</EmptyState>
                ) : (
                    <ul className="space-y-2.5 text-xs">
                        {budget.categories.map((category) => (
                            <li key={category.key}>
                                <div className="mb-1 flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-grc-text">
                                        <span className="size-2.5 rounded-sm" style={{ backgroundColor: category.color }} />
                                        {category.label}
                                    </span>
                                    <span className="text-grc-muted tabular-nums">
                                        {money(category.amount)}, {calculatePercentage(category.amount, budget.expenses)}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-grc-bg">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${calculatePercentage(category.amount, budget.expenses)}%`,
                                            backgroundColor: category.color,
                                        }}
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
