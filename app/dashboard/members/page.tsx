import { MEMBER_ROLE_LABELS } from "@/types/dashboard";
import { memberEventCounts, roleBreakdown } from "@/app/lib/dashboard/derive";
import { fixtureEvents, fixtureMembers } from "@/app/lib/dashboard/fixtures";

const members = fixtureMembers;
const eventCounts = memberEventCounts(members, fixtureEvents);

const colors = ["#1B3A6B", "#2BB5C0", "#5B7DB1", "#C0392B", "#8E9AAF", "#7FB3D5", "#1F2937"];

export default function DashboardMembersPage() {
  const breakdown = roleBreakdown(members).map(({ key, count }, i) => ({
    role: MEMBER_ROLE_LABELS[key],
    count,
    color: colors[i % colors.length],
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
      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-serif text-2xl text-[#1B3A6B]">Members</h1>
        <span className="rounded-full bg-[#2BB5C0] px-2 py-0.5 text-xs font-semibold text-white">
          {members.length}
        </span>
      </div>

      <section className="mb-6 overflow-hidden rounded-xl border border-grc-border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5.5 py-4">
          <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
            Member Roster
          </h2>
          <button
            type="button"
            className="rounded bg-[#2BB5C0] px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            + Add Member
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-gray-400">
                <th className="px-5.5 py-3 font-medium">Name</th>
                <th className="px-5.5 py-3 font-medium">Role / Team</th>
                <th className="px-5.5 py-3 font-medium">Email</th>
                <th className="px-5.5 py-3 font-medium">Year</th>
                <th className="px-5.5 py-3 font-medium">Events</th>
                <th className="px-5.5 py-3 font-medium text-red-400 text-right">Delete</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const events = eventCounts.get(m.id) ?? 0;
                return (
                <tr key={m.id} className="border-t border-gray-100">
                  <td className="px-5.5 py-3 text-gray-800">{m.name}</td>
                  <td className="px-5.5 py-3">
                    <span className="rounded bg-[#2BB5C0]/10 px-2 py-1 text-xs text-[#1f8f98]">
                      {MEMBER_ROLE_LABELS[m.role]}
                    </span>
                  </td>
                  <td className="px-5.5 py-3 text-gray-500">{m.email}</td>
                  <td className="px-5.5 py-3 text-gray-400">{m.classYear}</td>
                  <td className="px-5.5 py-3">
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[10px] ${
                        events > 0 ? "bg-[#2BB5C0] text-white" : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {events}
                    </span>
                  </td>
                  <td className="px-5.5 py-3 text-right">
                    <button
                      type="button"
                      className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs text-red-500 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-grc-border bg-white shadow-sm">
        <div className="flex items-center border-b border-gray-100 px-5.5 py-4">
          <h2 className="m-0 text-[13.5px] leading-normal font-semibold tracking-[0.01em] text-gray-800">
            Role Breakdown
          </h2>
        </div>

        <div className="flex flex-col items-center gap-8 p-5.5 sm:flex-row sm:justify-center">
          <div
            className="grid size-32 place-items-center rounded-full"
            style={{ background: `conic-gradient(${gradient})` }}
          >
            <div className="grid size-20 place-items-center rounded-full bg-white font-serif text-xl text-[#1B3A6B]">
              {members.length}
            </div>
          </div>

          <ul className="space-y-1 text-xs">
            {breakdown.map(({ role, count, color }) => (
              <li key={role} className="flex items-center gap-2">
                <span className="size-2.5 rounded-sm" style={{ backgroundColor: color }} />
                <span className="w-40 text-gray-700">{role}</span>
                <span className="text-gray-400">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}