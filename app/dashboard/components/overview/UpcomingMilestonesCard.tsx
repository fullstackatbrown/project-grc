import Badge from "../Badge";
import Card from "../Card";
import CardLink from "../CardLink";
import EmptyState from "../EmptyState";
import type { Milestone } from "./types";
import { describeMilestone, formatDisplayDate } from "./utils";

interface UpcomingMilestonesCardProps {
    milestones: Milestone[];
    today: string;
}

export function UpcomingMilestonesCard({ milestones, today }: UpcomingMilestonesCardProps) {
    return (
        <Card title="Upcoming milestones" action={<CardLink href="/dashboard/milestones">View all</CardLink>}>
            {milestones.length === 0 ? (
                <EmptyState>No upcoming milestones.</EmptyState>
            ) : (
                <ul className="divide-y divide-grc-border">
                    {milestones.map((milestone) => {
                        const due = describeMilestone(milestone, today);
                        return (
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
                            <Badge tone={due.tone}>{due.label}</Badge>
                        </li>
                        );
                    })}
                </ul>
            )}
        </Card>
    );
}
