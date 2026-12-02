"use client";

import { useState } from "react";
import Card from "../../components/Card";
import {
  CLIENT_STATUSES,
  EMPTY_CLIENT,
  INDUSTRIES,
  initialClients,
  type Client,
  type ClientDraft,
} from "../data";
import CSVImportButton from "../../components/CSVImportButton";
import ClientModal from "./ClientModal";
import ClientTable from "./ClientTable";
import IndustryMix from "./IndustryMix";
import PortfolioHealth from "./PortfolioHealth";
import { csvColumn, parseCsv } from "@/app/lib/csv";

// represents the client the modal is open for: a new one, an existing one, or none (closed).
type ModalState = { mode: "add" } | { mode: "edit"; client: Client } | null;

export default function ClientsView() {
  // local state only (frontend skeleton)
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [modal, setModal] = useState<ModalState>(null);

  function handleSave(draft: ClientDraft) {
    if (modal?.mode === "edit") {
      const { id } = modal.client;
      setClients((current) => current.map((c) => (c.id === id ? { ...draft, id } : c)));
    } else {
      setClients((current) => [
        ...current,
        { ...draft, id: Math.max(0, ...current.map((c) => c.id)) + 1 },
      ]);
    }
    setModal(null);
  }

  function handleDelete(client: Client) {
    setClients((current) => current.filter((c) => c.id !== client.id));
  }

  async function handleImport(file: File): Promise<string> {
    const [headerRow, ...rows] = parseCsv(await file.text());
    if (!headerRow || rows.length === 0) {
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

    const imported = rows.flatMap((row) => {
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

    setClients((current) => {
      let nextId = Math.max(0, ...current.map((client) => client.id)) + 1;
      return [...current, ...imported.map((client) => ({ ...client, id: nextId++ }))];
    });

    return `Imported ${imported.length} client(s).`;
  }

  return (
    <>
      <div className="mb-5 flex items-center gap-3">
        <h1 className="m-0 font-serif text-[26px] leading-tight font-semibold tracking-[0.01em] text-grc-navy">
          Clients
        </h1>
        <span
          className="rounded-full bg-grc-teal px-2.5 py-0.5 font-mono text-[10px] tracking-[0.06em] text-white"
          aria-label={`${clients.length} clients`}
        >
          {clients.length}
        </span>
      </div>

      <Card
        title="Client Portfolio"
        className="mb-5"
        action={
          <div className="flex flex-wrap gap-2">
            <CSVImportButton onImport={handleImport} />
            <button
              type="button"
              onClick={() => setModal({ mode: "add" })}
              className="cursor-pointer rounded bg-grc-teal px-5.5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-grc-teal-dark"
            >
              + Add Client
            </button>
          </div>
        }
      >
        <ClientTable
          clients={clients}
          onEdit={(client) => setModal({ mode: "edit", client })}
          onDelete={handleDelete}
        />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <PortfolioHealth clients={clients} />
        <IndustryMix clients={clients} />
      </div>

      {modal && (
        <ClientModal
          key={modal.mode === "edit" ? modal.client.id : "new"}
          mode={modal.mode}
          initial={modal.mode === "edit" ? modal.client : EMPTY_CLIENT}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      )}
    </>
  );
}
