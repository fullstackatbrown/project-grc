import Link from "next/link";
import type { Milestone } from "./types";
import { formatDisplayDate, getMilestoneStatusClasses } from "./utils";

interface UpcomingMilestonesCardProps {
    milestones: Milestone[];
}

export function UpcomingMilestonesCard({ milestones }: UpcomingMilestonesCardProps) {
    return (
        <section className="rounded-xl border border-grc-border/70 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-grc-border/60 px-5.5 py-4">
                <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-grc-navy">
                    Upcoming Milestones
                </h2>
                <Link
                    href="/dashboard/milestones"
                    className="text-xs font-medium text-grc-teal transition-colors hover:text-grc-navy"
                >
                    View all &rarr;
                </Link>
            </div>

            {milestones.length === 0 ? (
                <p className="px-5.5 py-5 text-center text-xs text-grc-muted">No upcoming milestones.</p>
            ) : (
                <ul className="divide-y divide-grc-border/60">
                    {milestones.map((milestone) => (
                        <li
                            key={milestone.id}
                            className="flex items-start justify-between gap-4 px-5.5 py-3 text-sm transition-colors hover:bg-grc-hover"
                        >
                            <div className="flex items-start gap-3">
                                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-grc-teal" />
                                <div>
                                    <p className="text-grc-text">{milestone.title}</p>
                                    <p className="mt-0.5 text-xs text-grc-muted">
                                        {milestone.owner} &middot;{" "}
                                        <time dateTime={milestone.dueDate}>
                                            {formatDisplayDate(milestone.dueDate)}
                                        </time>
                                    </p>
                                </div>
                            </div>

                            <span
                                className={`shrink-0 rounded px-2 py-0.5 text-xs ${getMilestoneStatusClasses(
                                    milestone.status,
                                )}`}
                            >
                                {milestone.status}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
