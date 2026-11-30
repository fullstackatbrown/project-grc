import Link from "next/link";
import type { ClientEngagement } from "./types";
import { getClientStatusClasses } from "./utils";

interface ActiveClientsCardProps {
    clients: ClientEngagement[];
}

export function ActiveClientsCard({ clients }: ActiveClientsCardProps) {
    return (
        <section className="rounded-xl border border-grc-border/70 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-grc-border/60 px-5.5 py-4">
                <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-grc-navy">
                    Active Clients
                </h2>
                <Link
                    href="/dashboard/clients"
                    className="text-xs font-medium text-grc-teal transition-colors hover:text-grc-navy"
                >
                    View all &rarr;
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-grc-muted">
                            <th className="px-5.5 py-2.5 font-medium">Client</th>
                            <th className="px-5.5 py-2.5 font-medium">Industry</th>
                            <th className="px-5.5 py-2.5 text-right font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.length === 0 ? (
                            <tr className="border-t border-grc-border/60">
                                <td colSpan={3} className="px-5.5 py-5 text-center text-xs text-grc-muted">
                                    No active clients yet.
                                </td>
                            </tr>
                        ) : (
                            clients.map((client) => (
                                <tr
                                    key={client.id}
                                    className="border-t border-grc-border/60 transition-colors hover:bg-grc-hover"
                                >
                                    <td className="px-5.5 py-2.5 text-grc-text">{client.name}</td>
                                    <td className="px-5.5 py-2.5 text-xs text-grc-muted">{client.industry}</td>
                                    <td className="px-5.5 py-2.5 text-right">
                                        <span
                                            className={`inline-block rounded px-2 py-0.5 text-xs ${getClientStatusClasses(
                                                client.status,
                                            )}`}
                                        >
                                            {client.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
