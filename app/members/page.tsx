import MemberCard from "../components/MemberCard";
import { getAllMembers } from "@/app/lib/members";
import AccentLine from "../components/AccentLine";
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

  // Separate members into their respective categories
  const executiveKeywords = ["vp", "president", "executive"];
  const consultantKeywords = ["consultant", "consulting"];
  const insightsKeywords = ["insights"];

  const executiveBoard = members.filter(member =>
    executiveKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

  const consultants = members.filter(member =>
    consultantKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

  const insightsFellows = members.filter(member =>
    insightsKeywords.some(keyword =>
      member.metadata.role?.toLowerCase().includes(keyword)
    )
  );

    console.log("All members:", members);

  return (
      <main>

        {/* Title of page */}
        <PageHeader headerTitle="Our Members"/>

        {/* Section 1: Executive Board */}
        <section className="mb-10 px-5 py-20">
          <h2 className="mb-5 text-2xl font-semibold text-center">Executive Board</h2>
          <div className="flex justify-center">
            <AccentLine color="#000000"/>
          </div>

          {/* Grid of MemberCards for Executive Board */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            {executiveBoard.map(member => (
              <MemberCard
                key={member.id}
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            ))}
          </div>
        </section>


        {/* Section 2: Consultants */}
        <section className="px-5 py-20 border-b border-gray-100 bg-gray-100">
          <h2 className="mb-5 text-2xl font-semibold text-center">Consultants</h2>
          <div className="flex justify-center">
            <AccentLine color="#000000"/>
          </div>

          {/* Grid of MemberCards for Consultants */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            {consultants.map(member => (
              <MemberCard
                key={member.id}
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            ))}
          </div>
        </section>


        {/* Section 3: Insights Fellows */}
        <section className="mb-10 px-5 py-20">
          <h2 className="mb-5 text-2xl font-semibold text-center">Insights Fellows</h2>
          <div className="flex justify-center">
            <AccentLine color="#000000"/>
          </div>

          {/* Grid of MemberCards for Insights Fellows */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            
            {insightsFellows.map(member => (
              <MemberCard
                key={member.id}
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            ))}
          </div>
        </section>

      </main>
  );
}
