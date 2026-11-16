type Member = {
  id: number;
  name: string;
  role: string;
  email: string;
  year: number;
  events: number;
};

// placeholder data until we hook it up to something real
const members: Member[] = [
  { id: 1, name: "Member One", role: "President", email: "member1@brown.edu", year: 2026, events: 2 },
  { id: 2, name: "Member Two", role: "Executive VP", email: "member2@brown.edu", year: 2026, events: 1 },
  { id: 3, name: "Member Three", role: "Consulting VP", email: "member3@brown.edu", year: 2027, events: 0 },
  { id: 4, name: "Member Four", role: "Project Lead", email: "member4@brown.edu", year: 2028, events: 0 },
  { id: 5, name: "Member Five", role: "Project Lead", email: "member5@brown.edu", year: 2028, events: 3 },
  { id: 6, name: "Member Six", role: "Consulting Analyst", email: "member6@brown.edu", year: 2029, events: 0 },
  { id: 7, name: "Member Seven", role: "Consulting Analyst", email: "member7@brown.edu", year: 2029, events: 0 },
  { id: 8, name: "Member Eight", role: "Insights Fellow", email: "member8@brown.edu", year: 2029, events: 1 },
];

const colors = ["#1B3A6B", "#2BB5C0", "#5B7DB1", "#C0392B", "#8E9AAF", "#7FB3D5", "#1F2937"];

function getRoleBreakdown(list: Member[]) {
  const counts = new Map<string, number>();
  for (const m of list) counts.set(m.role, (counts.get(m.role) ?? 0) + 1);
  return [...counts.entries()].map(([role, count], i) => ({
    role,
    count,
    color: colors[i % colors.length],
  }));
}

export default function DashboardMembersPage() {
  const breakdown = getRoleBreakdown(members);

  let start = 0;
  const gradient = breakdown
    .map(({ count, color }) => {
      const end = start + (count / members.length) * 360;
      const stop = `${color} ${start}deg ${end}deg`;
      start = end;
      return stop;
    })
    .join(", ");

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="mb-6 flex items-center gap-3">
        <h1 className="font-serif text-2xl text-[#1B3A6B]">Members</h1>
        <span className="rounded-full bg-[#2BB5C0] px-2 py-0.5 text-xs font-semibold text-white">
          {members.length}
        </span>
      </div>

      <section className="mb-6 rounded-md bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-gray-800">Member Roster</h2>
          <button
            type="button"
            className="rounded bg-[#2BB5C0] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            + Add Member
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-gray-400">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-6 py-3 font-medium">Role / Team</th>
                <th className="px-6 py-3 font-medium">Email</th>
                <th className="px-6 py-3 font-medium">Year</th>
                <th className="px-6 py-3 font-medium">Events</th>
                <th className="px-6 py-3 font-medium text-red-400 text-right">Delete</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => (
                <tr key={m.id} className="border-t border-gray-100">
                  <td className="px-6 py-3 text-gray-800">{m.name}</td>
                  <td className="px-6 py-3">
                    <span className="rounded bg-[#2BB5C0]/10 px-2 py-1 text-xs text-[#1f8f98]">
                      {m.role}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{m.email}</td>
                  <td className="px-6 py-3 text-gray-400">{m.year}</td>
                  <td className="px-6 py-3">
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[10px] ${
                        m.events > 0 ? "bg-[#2BB5C0] text-white" : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {m.events}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-right">
                    <button
                      type="button"
                      className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-xs text-red-500 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-md bg-white p-6 shadow-sm">
        <h2 className="mb-6 text-sm font-semibold text-gray-800">Role Breakdown</h2>

        <div className="flex flex-col items-center gap-8 sm:flex-row sm:justify-center">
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
    </main>
  );
}