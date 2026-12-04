import MemberCard from "../components/MemberCard";
import { getAllMembers } from "@/app/lib/members";
import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import PageHeader from "../components/PageHeader";
import { groupMembers } from "./data";

export const dynamic = "force-dynamic";

export default async function Members() {
  const members = await getAllMembers();
  const groups = groupMembers(members);

  return (
    <main>
      <PageHeader headerTitle="Our members" />
      {groups.map((group) => (
        <Section key={group.title} tone={group.tone}>
          <SectionHeading accent={group.accent}>{group.title}</SectionHeading>
          <div className="grid pt-2.5 grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {group.members.map((member) => (
              <MemberCard
                key={member.id}
                title={member.title}
                metadata={member.metadata}
              />
            ))}
          </div>
        </Section>
      ))}
    </main>
  );
}
