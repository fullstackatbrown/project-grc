import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import { Td, Th } from "../Table";
import type { ClientEngagement } from "./types";

interface ActiveClientsCardProps {
    clients: ClientEngagement[];
}

export function ActiveClientsCard({ clients }: ActiveClientsCardProps) {
    return (
        <Card title="Active clients" action={<CardLink href="/dashboard/clients">View all</CardLink>}>
            {clients.length === 0 ? (
                <EmptyState>No active clients yet.</EmptyState>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr>
                                <Th>Client</Th>
                                <Th className="text-right">Industry</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {clients.map((client) => (
                                <tr key={client.id} className="border-b border-grc-border last:border-b-0 hover:bg-grc-hover">
                                    <Td>{client.name}</Td>
                                    <Td className="text-right text-xs text-grc-muted">{client.industry}</Td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );
}
