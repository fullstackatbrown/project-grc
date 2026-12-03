import { industryMix } from "@/app/lib/dashboard/derive";
import type { Client, Industry } from "@/types/dashboard";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";

type IndustriesPanelProps = {
  clients: readonly Client[];
  industries: readonly Industry[];
};

export default function IndustriesPanel({ clients, industries }: IndustriesPanelProps) {
  const servedIndustries = industryMix(clients, industries).filter(({ count }) => count > 0);

  return (
    <>
      <PageHeader title="Industries" count={servedIndustries.length} countLabel={`${servedIndustries.length} industries`} />
      <Card title="Sectors we've served">
        {servedIndustries.length > 0 ? (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(140px,100%),1fr))] gap-3 p-4 sm:p-5">
            {servedIndustries.map(({ industry, count }) => (
              <li
                key={industry.id}
                className="rounded-md border border-grc-border bg-grc-surface px-3.5 py-4.5 text-center leading-relaxed wrap-anywhere"
              >
                <span aria-hidden="true" className="block">{industry.icon || "🌐"}</span>
                <h3 className="mb-1 text-[13px] font-bold">{industry.name}</h3>
                <p className="text-xs text-grc-muted tabular-nums">
                  {count} {count === 1 ? "client" : "clients"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>Add clients with industry tags to see sectors here.</EmptyState>
        )}
      </Card>
    </>
  );
}
