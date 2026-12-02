import StatTile from "../StatTile";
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
                <StatTile
                    key={metric.id}
                    href={metric.href}
                    label={metric.label}
                    value={metric.value}
                    subtitle={metric.subtitle}
                    accentClassName={getKpiAccentClass(metric.accent)}
                />
            ))}
        </section>
    );
}
