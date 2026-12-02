import Badge from "../Badge";
import Card from "../Card";
import CardLink from "../CardLink";
import { CHART_COLORS } from "../chartColors";
import type { BudgetSummary } from "./types";
import {
    calculatePercentage,
    clampPercentage,
    formatCurrency,
    summarizeBudget,
} from "./utils";

interface BudgetSnapshotCardProps {
    budget: BudgetSummary;
}

export function BudgetSnapshotCard({ budget }: BudgetSnapshotCardProps) {
    const { totalSpent, remaining, utilizationPct, isOverBudget } = summarizeBudget(budget);

    return (
        <Card
            title="Budget snapshot"
            action={
                <div className="flex items-center gap-3">
                    <Badge tone="teal">{budget.fiscalTerm}</Badge>
                    <CardLink href="/dashboard/finances">View all</CardLink>
                </div>
            }
        >

            <div className="p-5">
                <div className="mb-4 grid grid-cols-3 gap-4 border-b border-grc-border pb-4">
                    <div>
                        <p className="text-xs font-bold text-grc-muted">
                            Total income
                        </p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-grc-navy">
                            {formatCurrency(budget.totalAllocated)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-grc-muted">
                            Spent
                        </p>
                        <p className="mt-1 text-lg font-bold tabular-nums text-grc-navy">
                            {formatCurrency(totalSpent)}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-grc-muted">
                            Remaining
                        </p>
                        <p
                            className={`mt-1 text-lg font-bold tabular-nums ${isOverBudget ? "text-grc-red" : "text-grc-teal-ink"
                                }`}
                        >
                            {formatCurrency(remaining)}
                        </p>
                    </div>
                </div>

                <div className="mb-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-grc-text">Overall utilization</span>
                        <span className="font-bold text-grc-navy tabular-nums">{utilizationPct}%</span>
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Overall budget utilization"
                        aria-valuenow={utilizationPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 w-full overflow-hidden rounded-full bg-grc-bg"
                    >
                        <div
                            className={`h-full rounded-full ${isOverBudget ? "bg-grc-red" : "bg-grc-teal"}`}
                            style={{ width: `${clampPercentage(utilizationPct)}%` }}
                        />
                    </div>
                </div>

                <ul className="space-y-2.5 text-xs">
                    {budget.categories.map((category, i) => {
                        const color = CHART_COLORS[i % CHART_COLORS.length];
                        const pct = calculatePercentage(category.spent, category.allocated);
                        return (
                            <li key={category.id}>
                                <div className="mb-1 flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-grc-text">
                                        <span
                                            className="size-2.5 rounded-sm"
                                            style={{ backgroundColor: color }}
                                        />
                                        {category.label}
                                    </span>
                                    <span className="text-grc-muted tabular-nums">
                                        {formatCurrency(category.spent)} / {formatCurrency(category.allocated)}
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-grc-bg">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${clampPercentage(pct)}%`,
                                            backgroundColor: color,
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </Card>
    );
}
