import { MEMBER_ROLE_LABELS, ROLE_GROUPS, ROLE_GROUP_LABELS } from "@/types/dashboard";
import { memberEventCounts, roleGroupBreakdown } from "@/app/lib/dashboard/derive";
import { fixtureEvents, fixtureMembers } from "@/app/lib/dashboard/fixtures";
import Badge from "../components/Badge";
import Button from "../components/Button";
import Card from "../components/Card";
import { CHART_COLORS } from "../components/chartColors";
import PageHeader from "../components/PageHeader";
import PieChart from "../components/PieChart";
import { Td, Th } from "../components/Table";

const members = fixtureMembers;
const eventCounts = memberEventCounts(members, fixtureEvents);

export default function DashboardMembersPage() {
  const slices = roleGroupBreakdown(members).map(({ key, count }) => ({
    key,
    label: ROLE_GROUP_LABELS[key],
    value: count,
    color: CHART_COLORS[ROLE_GROUPS.indexOf(key)],
  }));

  return (
    <>
      <PageHeader title="Members" count={members.length} countLabel={`${members.length} members`} />

      <div className="mb-6 grid gap-5 lg:grid-cols-2">
        <Card title="Members by role group">
          <PieChart slices={slices} ariaLabel="Members by role group" showShare={false} />
        </Card>
      </div>

      <Card title="Member roster" action={<Button>Add member</Button>}>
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
    </>
  );
}
