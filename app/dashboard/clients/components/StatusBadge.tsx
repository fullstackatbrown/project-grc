import Badge, { type BadgeTone } from "../../components/Badge";
import type { ClientStatus } from "../types";

const TONES: Record<ClientStatus, BadgeTone> = {
  active: "teal",
  completed: "navy",
  pending: "muted",
};

const LABELS: Record<ClientStatus, string> = {
  active: "Active",
  completed: "Completed",
  pending: "Pending",
};

export default function StatusBadge({ status }: { status: ClientStatus }) {
  return <Badge tone={TONES[status]}>{LABELS[status]}</Badge>;
}
