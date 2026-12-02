import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import { Td, Th } from "../Table";
import type { RecentEvent } from "./types";
import { formatDisplayDate } from "./utils";

interface RecentEventsCardProps {
    events: RecentEvent[];
}

export function RecentEventsCard({ events }: RecentEventsCardProps) {
    return (
        <Card title="Recent events" action={<CardLink href="/dashboard/events">View all</CardLink>}>
            {events.length === 0 ? (
                <EmptyState>No recent events recorded.</EmptyState>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr>
                                <Th>Event</Th>
                                <Th>Date</Th>
                                <Th className="text-right">Attendance</Th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((event) => (
                                <tr key={event.id} className="border-b border-grc-border last:border-b-0 hover:bg-grc-hover">
                                    <Td>{event.title}</Td>
                                    <Td className="text-xs whitespace-nowrap text-grc-muted tabular-nums">
                                        <time dateTime={event.date}>{formatDisplayDate(event.date)}</time>
                                    </Td>
                                    <Td className="text-right font-bold tabular-nums">
                                        <span aria-label={`${event.attended} members attended`}>{event.attended}</span>
                                    </Td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </Card>
    );
}
