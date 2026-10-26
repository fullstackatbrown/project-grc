import type { Member } from '@/types/member';

export type MemberFilters = {
  name?: string; //filtering by name and role
  role?: string;
};

export function filterMembers(members: Member[], { name = '', role = '' }: MemberFilters): Member[] {
    // filterMembers: input is a list of members and a MemberFilters object
    //output is a list of members that match the filters
  const query = name.trim().toLowerCase(); //trim to remove whitespace
  return members.filter(
    (m) =>
      (!query || m.title.toLowerCase().includes(query)) &&
      (!role || m.metadata.role === role) //the ! is for if the role/query is empty then return all
  ); 
}

export function getRoles(members: Member[]): string[] {
  return [...new Set(members.map((m) => m.metadata.role))].sort();
}