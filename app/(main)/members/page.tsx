import MemberCard from "../components/MemberCard";
import { getAllMembers } from "@/app/lib/members";
import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import PageHeader from "../components/PageHeader";

interface Member {
  id: string;
  slug: string;
  title: string;
  metadata: {
    role: string;
    bio?: string | null;
    year?: number | null;
    headshot?: {
      url: string;
      imgix_url: string;
    } | null;
    linkedin?: string | null;
  };
}

export default async function Members() {
  const members: Member[] = await getAllMembers();

  const executiveKeywords = ["vp", "president", "executive"];
  const analystKeywords = ["consultant", "consulting", "analyst"];
  const insightsKeywords = ["insights"];

  const executiveBoard = members.filter(member =>
    executiveKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

  const analysts = members.filter(member =>
    analystKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

  const insightsFellows = members.filter(member =>
    insightsKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

  const groups = [
    { title: "Executive board", accent: "navy", tone: "white", members: executiveBoard },
    { title: "Analysts", accent: "maroon", tone: "surface", members: analysts },
    { title: "Insights fellows", accent: "navy", tone: "white", members: insightsFellows },
  ] as const;

  return (
    <main>
      <PageHeader headerTitle="Our members" />
      {groups.map((group) => (
        <Section key={group.title} tone={group.tone}>
          <SectionHeading accent={group.accent} align="center">{group.title}</SectionHeading>
          <div className="grid grid-cols-1 justify-items-center gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {group.members.map((member) => (
              <MemberCard
                key={member.id}
                id={member.id}
                slug={member.slug}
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
