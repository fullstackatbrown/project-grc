"use client";

import { useState } from "react";
import Card from "../../components/Card";
import { EMPTY_CLIENT, initialClients, type Client, type ClientDraft } from "../data";
import ClientModal from "./ClientModal";
import ClientTable from "./ClientTable";
import IndustryMix from "./IndustryMix";
import PortfolioHealth from "./PortfolioHealth";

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
          <button
            type="button"
            onClick={() => setModal({ mode: "add" })}
            className="cursor-pointer rounded bg-grc-teal px-5.5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-white transition-colors hover:bg-grc-teal-dark"
          >
            + Add Client
          </button>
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
