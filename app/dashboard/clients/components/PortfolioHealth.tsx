import Card from "../../components/Card";
import type { Client } from "../data";

const ROWS = [
  { label: "Active", status: "active", dot: "bg-grc-teal", text: "text-grc-teal" },
  { label: "Completed", status: "completed", dot: "bg-grc-navy", text: "text-grc-navy" },
  { label: "Pending", status: "pending", dot: "bg-grc-muted", text: "text-grc-muted" },
] as const;

export default function PortfolioHealth({ clients }: { clients: Client[] }) {
  const avgProgress = clients.length
    ? Math.round(clients.reduce((sum, c) => sum + c.progress, 0) / clients.length)
    : 0;

  return (
    <Card title="Portfolio Health">
      <div className="px-5 py-4">
        {clients.length === 0 ? (
          <div className="py-6 text-center font-mono text-[13px] text-grc-muted">No clients yet</div>
        ) : (
          <>
            <div className="mb-4">
              <div className="mb-1.5 font-mono text-[10px] tracking-[0.12em] text-grc-muted uppercase">
                Avg. project progress
              </div>
              <div className="flex items-center gap-2.5">
                <div className="h-2.5 flex-1 overflow-hidden rounded bg-grc-surface">
                  <div
                    className="h-2.5 rounded bg-linear-to-r from-grc-navy to-grc-teal transition-[width] duration-500"
                    style={{ width: `${avgProgress}%` }}
                  />
                </div>
                <span className="min-w-9 font-mono text-[13px] font-medium text-grc-navy">
                  {avgProgress}%
                </span>
              </div>
            </div>
            <ul>
              {ROWS.map((row) => (
                <li
                  key={row.status}
                  className="flex items-center justify-between border-b border-grc-border py-2.5"
                >
                  <span className="flex items-center gap-2 text-[13.5px]">
                    <span className={`size-2 rounded-full ${row.dot}`} aria-hidden="true" />
                    {row.label}
                  </span>
                  <span className={`font-mono text-base font-semibold ${row.text}`}>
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
