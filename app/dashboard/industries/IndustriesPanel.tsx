import { industryMix } from "@/app/lib/dashboard/derive";
import type { Client, Industry } from "@/types/dashboard";

type IndustriesPanelProps = {
  clients: readonly Client[];
  industries: readonly Industry[];
};

export default function IndustriesPanel({ clients, industries }: IndustriesPanelProps) {
  const servedIndustries = industryMix(clients, industries).filter(({ count }) => count > 0);

  return (
    <>
      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-serif text-2xl text-[#1B3A6B]">Industries</h1>
      </div>
      <section
        aria-labelledby="sectors-heading"
        className="overflow-hidden rounded-lg border border-grc-border bg-white shadow-sm"
      >
        <header className="border-b border-grc-border px-5.5 py-4">
          <h2 id="sectors-heading" className="m-0 font-sans text-sm leading-relaxed font-semibold tracking-[0.01em]">
            Sectors We&apos;ve Served
          </h2>
        </header>
        {servedIndustries.length > 0 ? (
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(140px,100%),1fr))] gap-3 p-4 sm:p-5">
            {servedIndustries.map(({ industry, count }) => (
              <li
                key={industry.id}
                className="rounded-md border border-grc-border bg-grc-surface px-3.5 py-4.5 text-center leading-relaxed wrap-anywhere"
              >
                <span aria-hidden="true" className="block">{industry.icon || "🌐"}</span>
                <h3 className="mt-0 mb-1 font-sans text-[12.5px] leading-relaxed font-medium tracking-normal">
                  {industry.name}
                </h3>
                <p className="m-0 font-mono text-[11px] leading-relaxed font-normal tracking-normal text-[#657189]">
                  {count} {count === 1 ? "client" : "clients"}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 px-5 py-10 text-center font-mono text-[13px] leading-relaxed font-normal tracking-[0.04em] text-[#657189]">
            Add clients with industry tags to see sectors here.
          </p>
        )}
      </section>
    </>
  );
}
