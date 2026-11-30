import type { Client } from "../data";
import StatusBadge from "./StatusBadge";

type ClientTableProps = {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
};

const TH = "border-b border-grc-border bg-grc-surface px-5.5 py-3 text-left font-mono text-[10px] font-medium tracking-[0.12em] uppercase";

export default function ClientTable({ clients, onEdit, onDelete }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="px-5 py-10 text-center font-mono text-[13px] tracking-[0.04em] text-grc-muted">
        No clients yet. Add one to get started.
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr className="text-grc-muted">
            <th className={TH}>Organization</th>
            <th className={TH}>Industry</th>
            <th className={TH}>Project</th>
            <th className={TH}>Progress</th>
            <th className={TH}>Status</th>
            <th className={`${TH} text-grc-red`}>
              <span className="sr-only">Actions: </span>Delete
            </th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr
              key={client.id}
              onClick={() => onEdit(client)}
              className="group cursor-pointer border-b border-grc-border last:border-b-0 hover:bg-[#f0f5ff]"
            >
              <td className="px-5.5 py-4 align-middle">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(client);
                  }}
                  className="cursor-pointer text-left text-[14px] font-semibold text-grc-text hover:text-grc-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal"
                >
                  {client.name}
                </button>
                <div className="text-xs text-grc-muted">{client.contact || "—"}</div>
                <div className="font-mono text-[9px] tracking-[0.06em] text-grc-teal opacity-0 transition-opacity group-hover:opacity-100">
                  click to edit
                </div>
              </td>
              <td className="px-5.5 py-4 align-middle">
                <span className="inline-block rounded-[3px] border border-[#c0e8ed] bg-[#e6f5f7] px-2 py-0.5 font-mono text-[11px] text-[#1a7a87]">
                  {client.industry}
                </span>
              </td>
              <td className="px-5.5 py-4 align-middle text-[13.5px]">{client.project || "—"}</td>
              <td className="px-5.5 py-4 align-middle">
                <div className="flex items-center gap-2">
                  <div
                    className="h-1.5 min-w-20 flex-1 rounded-sm bg-grc-surface"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={client.progress}
                    aria-label={`${client.name} progress`}
                  >
                    <div
                      className="h-1.5 rounded-sm bg-grc-teal transition-[width] duration-300"
                      style={{ width: `${client.progress}%` }}
                    />
                  </div>
                  <span className="w-9 font-mono text-[11px] text-grc-muted">{client.progress}%</span>
                </div>
              </td>
              <td className="px-5.5 py-4 align-middle">
                <StatusBadge status={client.status} />
              </td>
              <td className="px-5.5 py-4 align-middle">
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(client);
                  }}
                  aria-label={`Delete ${client.name}`}
                  className="cursor-pointer rounded border border-grc-red/35 bg-grc-red/10 px-3 py-1.5 text-[11.5px] leading-none font-semibold whitespace-nowrap text-grc-red transition-colors hover:border-grc-red hover:bg-grc-red hover:text-white"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
