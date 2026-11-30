import Link from "next/link";
import type { KpiMetric } from "./types";
import { getKpiAccentClass } from "./utils";

interface KpiGridProps {
    metrics: KpiMetric[];
}

export function KpiGrid({ metrics }: KpiGridProps) {
    return (
        <section
            aria-label="Dashboard summary metrics"
            className="mb-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-6"
        >
            {metrics.map((metric) => (
                <Link
                    key={metric.id}
                    href={metric.href}
                    className={`group block rounded-xl border border-grc-border/70 border-t-[3px] bg-white px-5.5 py-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-grc-teal hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal ${getKpiAccentClass(
                        metric.accent,
                    )}`}
                >
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-grc-muted transition-colors group-hover:text-grc-navy">
                        {metric.label}
                    </p>
                    <p className="mt-2 font-serif text-2xl leading-none text-grc-navy sm:text-[26px]">
                        {metric.value}
                    </p>
                    <p className="mt-2 text-[11px] text-grc-muted">{metric.subtitle}</p>
                </Link>
            ))}
        </section>
    );
}
