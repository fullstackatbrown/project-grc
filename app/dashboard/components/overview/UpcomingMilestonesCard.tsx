import Badge from "../Badge";
import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import type { Milestone } from "./types";
import { formatDisplayDate, getMilestoneStatusTone } from "./utils";

interface UpcomingMilestonesCardProps {
    milestones: Milestone[];
}

export function UpcomingMilestonesCard({ milestones }: UpcomingMilestonesCardProps) {
    return (
        <Card title="Upcoming milestones" action={<CardLink href="/dashboard/milestones">View all</CardLink>}>
            {milestones.length === 0 ? (
                <EmptyState>No upcoming milestones.</EmptyState>
            ) : (
                <ul className="divide-y divide-grc-border">
                    {milestones.map((milestone) => (
                        <li
                            key={milestone.id}
                            className="flex items-start justify-between gap-4 px-5.5 py-3 text-sm hover:bg-grc-hover"
                        >
                            <div>
                                <p className="text-grc-text">{milestone.title}</p>
                                <p className="mt-0.5 text-xs text-grc-muted">
                                    {milestone.owner}, due{" "}
                                    <time dateTime={milestone.dueDate}>{formatDisplayDate(milestone.dueDate)}</time>
                                </p>
                            </div>
                            <Badge tone={getMilestoneStatusTone(milestone.status)}>{milestone.status}</Badge>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    );
}
