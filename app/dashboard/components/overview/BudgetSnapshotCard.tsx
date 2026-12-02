import Link from "next/link";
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
        <section className="rounded-xl border border-grc-border/70 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-grc-border/60 px-5.5 py-4">
                <div className="flex items-center gap-2">
                    <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-grc-navy">
                        Budget Snapshot
                    </h2>
                    <span className="rounded bg-grc-teal/10 px-2 py-0.5 text-[11px] text-[#1f8f98]">
                        {budget.period}
                    </span>
                </div>
                <Link
                    href="/dashboard/finances"
                    className="text-xs font-medium text-grc-teal transition-colors hover:text-grc-navy"
                >
                    View all &rarr;
                </Link>
            </div>

            <div className="p-5">
                <div className="mb-4 grid grid-cols-3 gap-4 border-b border-grc-border/60 pb-4">
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-grc-muted">
                            Total Income
                        </p>
                        <p className="mt-1 font-serif text-lg text-grc-navy">
                            {formatCurrency(budget.income)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-grc-muted">
                            Spent
                        </p>
                        <p className="mt-1 font-serif text-lg text-grc-navy">
                            {formatCurrency(totalSpent)}
                        </p>
                    </div>
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wider text-grc-muted">
                            Remaining
                        </p>
                        <p
                            className={`mt-1 font-serif text-lg ${isOverBudget ? "text-[#C0392B]" : "text-[#1f8f98]"
                                }`}
                        >
                            {formatCurrency(remaining)}
                        </p>
                    </div>
                </div>

                <div className="mb-5">
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="text-grc-text">Overall Utilization</span>
                        <span className="font-medium text-grc-navy">{utilizationPct}%</span>
                    </div>
                    <div
                        role="progressbar"
                        aria-label="Overall budget utilization"
                        aria-valuenow={utilizationPct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 w-full overflow-hidden rounded-full bg-gray-100"
                    >
                        <div
                            className={`h-full rounded-full ${isOverBudget ? "bg-[#C0392B]" : "bg-grc-teal"}`}
                            style={{ width: `${clampPercentage(utilizationPct)}%` }}
                        />
                    </div>
                </div>

                {budget.categories.length === 0 && (
                    <p className="text-center text-xs text-grc-muted">No spending recorded this year.</p>
                )}

                <ul className="space-y-2.5 text-xs">
                    {budget.categories.map((category) => {
                        // Share of this year's spending.
                        const pct = calculatePercentage(category.spent, totalSpent);
                        return (
                            <li key={category.id}>
                                <div className="mb-1 flex items-center justify-between">
                                    <span className="flex items-center gap-2 text-grc-text">
                                        <span
                                            className="size-2.5 rounded-sm"
                                            style={{ backgroundColor: category.color }}
                                        />
                                        {category.label}
                                    </span>
                                    <span className="text-grc-muted">
                                        {formatCurrency(category.spent)} &middot; {pct}%
                                    </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className="h-full rounded-full"
                                        style={{
                                            width: `${clampPercentage(pct)}%`,
                                            backgroundColor: category.color,
                                        }}
                                    />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
