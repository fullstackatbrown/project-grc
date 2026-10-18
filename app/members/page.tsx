import { getAllMembers } from '@/lib/members';

export default async function MembersPage() {
  const members = await getAllMembers();

  return (
    <main>
      <h1>Members</h1>
      <ul>
        {members.map((m) => (
          <li key={m.id}>
            {m.title} — {m.metadata.role}
          </li>
        ))}
      </ul>
    </main>
  );
}