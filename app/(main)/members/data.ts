import { getAllMembers } from "@/app/lib/members";
import type { Member } from "@/types/member";

export type MemberGroup = {
  title: string;
  accent: "navy" | "maroon";
  tone: "white" | "surface";
  members: Member[];
};

const EXECUTIVE_KEYWORDS = ["vp", "president", "executive"];
const ANALYST_KEYWORDS = ["consultant", "consulting", "analyst"];
const INSIGHTS_KEYWORDS = ["insights"];

export function groupMembers(members: Member[]): MemberGroup[] {
  const membersForKeywords = (keywords: string[]) =>
    members.filter((member) =>
      keywords.some((keyword) => member.metadata.role?.toLowerCase().includes(keyword)),
    );

  return [
    { title: "Executive board", accent: "navy", tone: "white", members: membersForKeywords(EXECUTIVE_KEYWORDS) },
    { title: "Analysts", accent: "maroon", tone: "surface", members: membersForKeywords(ANALYST_KEYWORDS) },
    { title: "Insights fellows", accent: "navy", tone: "white", members: membersForKeywords(INSIGHTS_KEYWORDS) },
  ];
}

export async function getMembersPageData() {
  const members = await getAllMembers();
  return groupMembers(members);
}
