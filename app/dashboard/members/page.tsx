import { MEMBER_ROLE_LABELS } from "@/types/dashboard";
import { memberEventCounts, roleBreakdown } from "@/app/lib/dashboard/derive";
import { fixtureEvents, fixtureMembers } from "@/app/lib/dashboard/fixtures";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import { CHART_COLORS } from "../components/chartColors";
import PageHeader from "../components/PageHeader";
import { Td, Th } from "../components/Table";

const members = fixtureMembers;
const eventCounts = memberEventCounts(members, fixtureEvents);

export default function DashboardMembersPage() {
  const breakdown = roleBreakdown(members).map(({ key, count }, i) => ({
    role: MEMBER_ROLE_LABELS[key],
    count,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const gradient = breakdown
    .map(({ count, color }, i) => {
      const before = breakdown.slice(0, i).reduce((sum, b) => sum + b.count, 0);
      const start = (before / members.length) * 360;
      const end = ((before + count) / members.length) * 360;
      return `${color} ${start}deg ${end}deg`;
    })
    .join(", ");

  return (
    <>
      <PageHeader title="Members" count={members.length} countLabel={`${members.length} members`} />

      <Card title="Member roster" className="mb-6" action={<Button>Add member</Button>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Role or team</Th>
                <Th>Email</Th>
                <Th>Year</Th>
                <Th>Events</Th>
                <Th>
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-b border-grc-border last:border-b-0 hover:bg-grc-hover">
                  <Td className="font-bold">{m.name}</Td>
                  <Td>
                    <Badge tone="teal">{MEMBER_ROLE_LABELS[m.role]}</Badge>
                  </Td>
                  <Td className="text-grc-muted">{m.email}</Td>
                  <Td className="text-grc-muted tabular-nums">{m.classYear}</Td>
                  <Td className="font-bold tabular-nums">{eventCounts.get(m.id) ?? 0}</Td>
                  <Td className="text-right">
                    <Button variant="danger" size="sm" aria-label={`Delete ${m.name}`}>
                      Delete
                    </Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Role breakdown">
        <div className="flex flex-col items-center gap-8 p-5.5 sm:flex-row sm:justify-center">
          <div
            className="grid size-32 place-items-center rounded-full"
            style={{ background: `conic-gradient(${gradient})` }}
          >
            <div className="grid size-20 place-items-center rounded-full bg-white text-xl font-bold text-grc-navy tabular-nums">
              {members.length}
            </div>
          </div>

          <ul className="space-y-1 text-xs">
            {breakdown.map(({ role, count, color }) => (
              <li key={role} className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
                <span className="w-40">{role}</span>
                <span className="text-grc-muted tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </>
  );
}
