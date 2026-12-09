"use client";

import { useRef, useState } from "react";
import { DashboardApiError } from "@/app/lib/api/client";
import Button from "../../components/Button";
import Card from "../../components/Card";
import PageHeader from "../../components/PageHeader";
import { deleteClient, loadClientRows, saveClient, type ClientRow } from "../api";
import {
  CLIENT_STATUSES,
  EMPTY_CLIENT,
  INDUSTRIES,
  type Client,
  type ClientDraft,
} from "../types";
import CSVImportButton from "../../components/CSVImportButton";
import ClientModal from "./ClientModal";
import ClientTable from "./ClientTable";
import IndustryMix from "./IndustryMix";
import PortfolioHealth from "./PortfolioHealth";
import { csvColumn, parseCsv } from "@/app/lib/csv";

// represents the client the modal is open for: a new one, an existing one, or none (closed).
type ModalState = { mode: "add" } | { mode: "edit"; client: ClientRow } | null;

/** The API's message, with the per-field messages for a validation error. */
function errorText(err: unknown): string {
  if (!(err instanceof DashboardApiError)) return "Something went wrong, try again.";
  const fields = Object.values(err.fields ?? {});
  return fields.length > 0 ? fields.join("\n") : err.message;
}

type ClientsViewProps = {
  initialRows: ClientRow[];
  industries: string[];
};

export default function ClientsView({ initialRows, industries }: ClientsViewProps) {
  const [rows, setRows] = useState<ClientRow[]>(initialRows);
  const [modal, setModal] = useState<ModalState>(null);
  // Ignores a second Save while the first is still being sent.
  const saving = useRef(false);

  async function reload() {
    try {
      setRows(await loadClientRows());
    } catch (err) {
      window.alert(errorText(err));
    }
  }

  /** The table hands back the row as a `Client`; this finds the row with its API ids. */
  function rowFor(client: Client): ClientRow | undefined {
    return rows.find((row) => row.id === client.id);
  }

  async function handleSave(draft: ClientDraft) {
    if (saving.current) return;
    saving.current = true;
    try {
      await saveClient(draft, modal?.mode === "edit" ? modal.client : undefined);
      setModal(null);
    } catch (err) {
      // The modal stays open, so nothing typed is lost.
      window.alert(errorText(err));
    } finally {
      saving.current = false;
    }
    // Reload either way: a failed edit may have saved the client but not its project.
    await reload();
  }

  async function handleDelete(client: Client) {
    const row = rowFor(client);
    if (!row) return;
    const project = row.engagementId ? " and its projects" : "";
    if (!window.confirm(`Delete ${row.name}${project}? This can't be undone.`)) return;
    try {
      await deleteClient(row);
    } catch (err) {
      window.alert(errorText(err));
    }
    await reload();
  }

  async function handleImport(file: File): Promise<string> {
    const [headerRow, ...csvRows] = parseCsv(await file.text());
    if (!headerRow || csvRows.length === 0) {
      throw new Error("CSV must have a header row and at least one data row.");
    }

    const nameColumn = csvColumn(headerRow, "organization", "client");
    if (nameColumn === -1) {
      throw new Error(
        "Could not detect a client CSV. Include an organization or client column.",
      );
    }

    const industryColumn = csvColumn(headerRow, "industry");
    const contactColumn = csvColumn(headerRow, "contact");
    const projectColumn = csvColumn(headerRow, "project");
    const progressColumn = csvColumn(headerRow, "progress");
    const statusColumn = csvColumn(headerRow, "status");

    const imported: ClientDraft[] = csvRows.flatMap((row) => {
      const name = row[nameColumn]?.trim();
      if (!name) return [];
      const rawIndustry = industryColumn === -1 ? "" : row[industryColumn] ?? "";
      const industry =
        INDUSTRIES.find((item) => item.toLowerCase() === rawIndustry.toLowerCase()) ?? "Other";
      const rawStatus = statusColumn === -1 ? "" : row[statusColumn]?.toLowerCase();
      const status = CLIENT_STATUSES.find((item) => item === rawStatus) ?? "active";
      const progressValue =
        progressColumn === -1 ? 0 : Number.parseInt(row[progressColumn] ?? "", 10) || 0;

      return [{
        name,
        industry,
        contact: contactColumn === -1 ? "" : row[contactColumn] ?? "",
        project: projectColumn === -1 ? "" : row[projectColumn] ?? "",
        progress: Math.min(100, Math.max(0, progressValue)),
        status,
      }];
    });

    if (imported.length === 0) throw new Error("No client rows with an organization name were found.");

    // One at a time, so a new industry is created once and not once per row.
    let added = 0;
    const failures: string[] = [];
    for (const draft of imported) {
      try {
        await saveClient(draft);
        added++;
      } catch (err) {
        failures.push(`${draft.name}: ${errorText(err)}`);
      }
    }
    await reload();

    if (added === 0) throw new Error(`No clients were imported. ${failures[0]}`);
    return failures.length === 0
      ? `Imported ${added} client(s).`
      : `Imported ${added} client(s). ${failures.length} failed, e.g. ${failures[0]}`;
  }

  return (
    <>
      <PageHeader title="Clients" count={rows.length} countLabel={`${rows.length} clients`} />

      <Card
        title="Client portfolio"
        className="mb-5"
        action={
          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <Button onClick={() => setModal({ mode: "add" })}>Add client</Button>
          </div>
        }
      >
        <ClientTable
          clients={rows}
          onEdit={(client) => {
            const row = rowFor(client);
            if (row) setModal({ mode: "edit", client: row });
          }}
          onDelete={(client) => void handleDelete(client)}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <PortfolioHealth clients={rows} />
        <IndustryMix clients={rows} />
      </div>

      {modal && (
        <ClientModal
          key={modal.mode === "edit" ? modal.client.clientId : "new"}
          mode={modal.mode}
          initial={modal.mode === "edit" ? modal.client : EMPTY_CLIENT}
          industries={industries}
          onSave={(draft) => void handleSave(draft)}
          onCancel={() => setModal(null)}
        />
      )}
    </>
  );
}
