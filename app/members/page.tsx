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

  return (
    <main>
      {/* Page Header */}
      <PageHeader headerTitle="Our Members" />

      {/* Section 1: Executive Board */}
      <section className="px-6 py-12 sm:px-10 lg:px-16">
        <h2 className="mb-2 text-center text-2xl font-semibold">
          Executive Board
        </h2>

        <div className="mb-10 flex justify-center">
          <AccentLine color="#112F65" />
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 justify-items-center gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {executiveBoard.map(member => (
            <div key={member.id} className="w-full">
              <MemberCard
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Consultants */}
      <section className="border-y border-gray-200 bg-gray-100 px-6 py-12 sm:px-10 lg:px-16">
        <h2 className="mb-2 text-center text-2xl font-semibold">
          Consultants
        </h2>

        <div className="mb-10 flex justify-center">
          <AccentLine color="#7D2949" />
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 justify-items-center gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {consultants.map(member => (
            <div key={member.id} className="w-full">
              <MemberCard
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Insights Fellows */}
      <section className="px-6 py-12 sm:px-10 lg:px-16">
        <h2 className="mb-2 text-center text-2xl font-semibold">
          Insights Fellows
        </h2>

        <div className="mb-10 flex justify-center">
          <AccentLine color="#112F65" />
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 justify-items-center gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {insightsFellows.map(member => (
            <div key={member.id} className="w-full">
              <MemberCard
                id={member.id}
                slug={member.slug}
                title={member.title}
                metadata={member.metadata}
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}