import type { Client } from "../types";
import Badge from "../../components/Badge";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import { Td, Th } from "../../components/Table";
import StatusBadge from "./StatusBadge";

type ClientTableProps = {
  clients: Client[];
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
};

export default function ClientTable({ clients, onEdit, onDelete }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <EmptyState>No clients yet. Add one to get started.</EmptyState>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse">
        <thead>
          <tr>
            <Th>Organization</Th>
            <Th>Industry</Th>
            <Th>Project</Th>
            <Th>Progress</Th>
            <Th>Status</Th>
            <Th>
              <span className="sr-only">Actions</span>
            </Th>
          </tr>
        </thead>
        <tbody>
          {clients.map((client) => (
            <tr
              key={client.id}
              onClick={() => onEdit(client)}
              className="group cursor-pointer border-b border-grc-border last:border-b-0 hover:bg-grc-hover"
            >
              <Td>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onEdit(client);
                  }}
                  className="cursor-pointer text-left text-sm font-bold text-grc-text hover:text-grc-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grc-teal"
                >
                  {client.name}
                </button>
                <div className="text-xs text-grc-muted">{client.contact || "—"}</div>
              </Td>
              <Td>
                <Badge tone="teal">{client.industry}</Badge>
              </Td>
              <Td className="text-sm">{client.project || "—"}</Td>
              <Td>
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
                  <span className="w-9 text-xs text-grc-muted tabular-nums">{client.progress}%</span>
                </div>
              </Td>
              <Td>
                <StatusBadge status={client.status} />
              </Td>
              <Td>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(client);
                  }}
                  aria-label={`Delete ${client.name}`}
                >
                  Delete
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
