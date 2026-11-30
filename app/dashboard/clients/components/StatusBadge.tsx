import type { ClientStatus } from "../data";

const STYLES: Record<ClientStatus, string> = {
  active: "bg-grc-teal/10 text-[#1a9aaa]",
  completed: "bg-grc-navy/8 text-grc-navy",
  pending: "bg-grc-muted/10 text-grc-muted",
};

export default function StatusBadge({ status }: { status: ClientStatus }) {
  return (
    <span
      className={`inline-block rounded-[3px] px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-[0.04em] ${STYLES[status]}`}
    >
      {status}
    </span>
  );
}
