"use client";

import { useState } from "react";
import Button from "../../components/Button";
import Card from "../../components/Card";
import PageHeader from "../../components/PageHeader";
import { EMPTY_CLIENT, type Client, type ClientDraft } from "../data";
import ClientModal from "./ClientModal";
import ClientTable from "./ClientTable";
import IndustryMix from "./IndustryMix";
import PortfolioHealth from "./PortfolioHealth";

type ModalState = { mode: "add" } | { mode: "edit"; client: Client } | null;

type ClientsViewProps = {
  initialClients: Client[];
  industries: string[];
};

export default function ClientsView({ initialClients, industries }: ClientsViewProps) {
  const [clients, setClients] = useState<Client[]>(initialClients);
  const [modal, setModal] = useState<ModalState>(null);

  function handleSave(draft: ClientDraft) {
    if (modal?.mode === "edit") {
      const { id } = modal.client;
      setClients((current) => current.map((c) => (c.id === id ? { ...draft, id } : c)));
    } else {
      setClients((current) => [...current, { ...draft, id: crypto.randomUUID() }]);
    }
    setModal(null);
  }

  function handleDelete(client: Client) {
    setClients((current) => current.filter((c) => c.id !== client.id));
  }

  return (
    <>
      <PageHeader title="Clients" count={clients.length} countLabel={`${clients.length} clients`} />

      <Card
        title="Client portfolio"
        className="mb-5"
        action={
          <Button onClick={() => setModal({ mode: "add" })}>Add client</Button>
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
          industries={industries}
          onSave={handleSave}
          onCancel={() => setModal(null)}
        />
      )}
    </>
  );
}
