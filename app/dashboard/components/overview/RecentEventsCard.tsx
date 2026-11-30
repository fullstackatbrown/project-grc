import Link from "next/link";
import type { RecentEvent } from "./types";
import { formatDisplayDate } from "./utils";

interface RecentEventsCardProps {
    events: RecentEvent[];
}

export function RecentEventsCard({ events }: RecentEventsCardProps) {
    return (
        <section className="rounded-xl border border-grc-border/70 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-grc-border/60 px-5.5 py-4">
                <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-grc-navy">
                    Recent Events
                </h2>
                <Link
                    href="/dashboard/events"
                    className="text-xs font-medium text-grc-teal transition-colors hover:text-grc-navy"
                >
                    View all &rarr;
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="text-[10px] uppercase tracking-wider text-grc-muted">
                            <th className="px-5.5 py-2.5 font-medium">Event</th>
                            <th className="px-5.5 py-2.5 font-medium">Date</th>
                            <th className="px-5.5 py-2.5 text-right font-medium">Attendance</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.length === 0 ? (
                            <tr className="border-t border-grc-border/60">
                                <td colSpan={3} className="px-5.5 py-5 text-center text-xs text-grc-muted">
                                    No recent events recorded.
                                </td>
                            </tr>
                        ) : (
                            events.map((event) => (
                                <tr
                                    key={event.id}
                                    className="border-t border-grc-border/60 transition-colors hover:bg-grc-hover"
                                >
                                    <td className="px-5.5 py-2.5 text-grc-text">{event.title}</td>
                                    <td className="whitespace-nowrap px-5.5 py-2.5 text-xs text-grc-muted">
                                        <time dateTime={event.date}>{formatDisplayDate(event.date)}</time>
                                    </td>
                                    <td className="px-5.5 py-2.5 text-right">
                                        <span
                                            aria-label={`${event.attended} members attended`}
                                            className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-medium ${event.attended > 0
                                                ? "bg-grc-teal text-white"
                                                : "bg-gray-100 text-grc-muted"
                                                }`}
                                        >
                                            {event.attended}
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
