"use client";

import { useState } from "react";
import { formatCents, type Cents } from "@/types/dashboard";

export type PieSlice = {
  key: string;
  label: string;
  value: number;
  color: string;
};

type PieChartProps = {
  slices: PieSlice[];
  valueFormat?: "count" | "cents";
  ariaLabel: string;
  showShare?: boolean;
};

const SIZE = 168;
const RADIUS = SIZE / 2;

function point(angle: number) {
  return [RADIUS + RADIUS * Math.sin(angle), RADIUS - RADIUS * Math.cos(angle)];
}

function slicePath(start: number, end: number) {
  const [x1, y1] = point(start);
  const [x2, y2] = point(end);
  const largeArc = end - start > Math.PI ? 1 : 0;
  return `M ${RADIUS} ${RADIUS} L ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

export default function PieChart({ slices, valueFormat = "count", ariaLabel, showShare = true }: PieChartProps) {
  const formatValue = (value: number) => (valueFormat === "cents" ? formatCents(value as Cents) : String(value));
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const share = (value: number) => `${Math.round((value / total) * 100)}%`;
  const active = slices.find((slice) => slice.key === activeKey);

  const arcs = slices.map((slice, i) => {
    const before = slices.slice(0, i).reduce((sum, s) => sum + s.value, 0);
    const start = (before / total) * Math.PI * 2;
    return { slice, start, end: start + (slice.value / total) * Math.PI * 2 };
  });

  return (
    <div className="flex flex-col items-center gap-6 px-5 py-5 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          width={SIZE}
          height={SIZE}
          role="img"
          aria-label={`${ariaLabel}: ${slices.map((s) => `${s.label} ${formatValue(s.value)}`).join(", ")}`}
          onMouseLeave={() => setActiveKey(null)}
        >
          {arcs.map(({ slice, start, end }) =>
            slices.length === 1 ? (
              <circle
                key={slice.key}
                cx={RADIUS}
                cy={RADIUS}
                r={RADIUS}
                fill={slice.color}
                onMouseEnter={() => setActiveKey(slice.key)}
              />
            ) : (
              <path
                key={slice.key}
                d={slicePath(start, end)}
                fill={slice.color}
                stroke="white"
                strokeWidth={2}
                strokeLinejoin="round"
                opacity={activeKey && activeKey !== slice.key ? 0.45 : 1}
                className="transition-opacity"
                onMouseEnter={() => setActiveKey(slice.key)}
              />
            ),
          )}
        </svg>
        {active && (
          <div
            role="status"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-md border border-grc-border bg-white px-2.5 py-1.5 text-center text-xs whitespace-nowrap shadow-md"
          >
            <p className="font-bold text-grc-text">{active.label}</p>
            <p className="text-grc-muted tabular-nums">
              {formatValue(active.value)}
              {showShare && `, ${share(active.value)}`}
            </p>
          </div>
        )}
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2 text-[13px]">
        {slices.map((slice) => (
          <li
            key={slice.key}
            onMouseEnter={() => setActiveKey(slice.key)}
            onMouseLeave={() => setActiveKey(null)}
            className={`flex items-center gap-2 rounded px-1.5 py-0.5 ${activeKey === slice.key ? "bg-grc-hover" : ""}`}
          >
            <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: slice.color }} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{slice.label}</span>
            <span className="text-grc-muted tabular-nums">{formatValue(slice.value)}</span>
            {showShare && <span className="w-9 text-right text-grc-muted tabular-nums">{share(slice.value)}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
