import Card from "../../components/Card";
import EmptyState from "../../components/EmptyState";
import type { Client } from "../types";

const ROWS = [
  { label: "Active", status: "active", dot: "bg-grc-teal", text: "text-grc-teal-ink" },
  { label: "Completed", status: "completed", dot: "bg-grc-navy", text: "text-grc-navy" },
  { label: "Pending", status: "pending", dot: "bg-grc-muted", text: "text-grc-muted" },
] as const;

export default function PortfolioHealth({ clients }: { clients: Client[] }) {
  const avgProgress = clients.length
    ? Math.round(clients.reduce((sum, c) => sum + c.progress, 0) / clients.length)
    : 0;

  return (
    <Card title="Portfolio health">
      <div className="px-5 py-4">
        {clients.length === 0 ? (
          <EmptyState>No clients yet.</EmptyState>
        ) : (
          <>
            <div className="mb-4">
              <div className="mb-1.5 text-xs font-bold text-grc-muted">
                Average project progress
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-2.5 flex-1 overflow-hidden rounded bg-grc-surface">
                  <div
                    className="h-2.5 rounded bg-linear-to-r from-grc-navy to-grc-teal transition-[width] duration-500"
                    style={{ width: `${avgProgress}%` }}
                  />
                </div>
                <span className="min-w-9 text-[13px] font-bold text-grc-navy tabular-nums">
                  {avgProgress}%
                </span>
              </div>
            </div>
            <ul>
              {ROWS.map((row) => (
                <li
                  key={row.status}
                  className="flex items-center justify-between border-b border-grc-border py-2.5 last:border-b-0"
                >
                  <span className="flex items-center gap-2 text-sm">
                    <span className={`size-2 rounded-full ${row.dot}`} aria-hidden="true" />
                    {row.label}
                  </span>
                  <span className={`text-base font-bold tabular-nums ${row.text}`}>
                    {clients.filter((c) => c.status === row.status).length}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Card>
  );
}
