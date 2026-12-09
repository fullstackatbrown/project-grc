import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import type { Client } from "../types";

export default function IndustryMix({ clients }: { clients: Client[] }) {
  const counts = new Map<string, number>();
  for (const client of clients) {
    counts.set(client.industry, (counts.get(client.industry) ?? 0) + 1);
  }
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const max = sorted[0]?.[1] ?? 1;

  return (
    <Card title="Industry mix">
      <div className="px-5 py-4">
        {sorted.length === 0 ? (
          <EmptyState>No clients yet.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {sorted.map(([industry, count]) => (
              <li key={industry}>
                <div className="mb-1 flex justify-between text-[13px]">
                  <span>{industry}</span>
                  <span className="text-grc-muted tabular-nums">{count}</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-sm bg-grc-surface">
                  <div
                    className="h-1.5 rounded-sm bg-grc-teal transition-[width] duration-300"
                    style={{ width: `${(count / max) * 100}%` }}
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
