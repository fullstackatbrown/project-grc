import { getAllMembers } from '@/app/lib/members';// temporary page to show API data from Cosmic  
export default async function MembersPage() {
  const members = await getAllMembers();

  return <pre>{JSON.stringify(members, null, 2)}</pre>;
}