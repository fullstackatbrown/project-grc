import MemberCard from "../components/MemberCard";

export default function Members() {
  return (
      <main className="p-8">

        {/* Title of page */}
        <h1 className="mb-10 text-3xl font-bold text-black text-right">Our Members</h1>

        {/* Section 1: Executive Board */}
        <section className="mb-10 px-5 py-20">
          <h2 className="mb-5 text-2xl font-semibold text-center border-b border-black">Executive Board</h2>

          {/* Grid of MemberCards for Executive Board */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            <MemberCard
            name="Name 1"
            role="Role 1"
            classYear="Class Year: 1"
            image="put some image path here"
          />
          <MemberCard
            name="Name 2"
            role="Role 2"
            classYear="Class Year: 2"
            image="put some image path here"
          />
          <MemberCard
            name="Name 3"
            role="Role 3"
            classYear="Class Year: 3"
            image="put some image path here"
          />
          </div>
        </section>


        {/* Section 2: Consultants */}
        <section className="px-5 py-20 border-b border-gray-100 bg-gray-100">
          <h2 className="mb-5 text-2xl font-semibold text-center border-b border-black">Consultants</h2>

          {/* Grid of MemberCards for Consultants */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            <MemberCard
              name="Name 1"
              role="Role 1"
              classYear="Class Year: 1"
              image="put some image path here"
            />
            <MemberCard
              name="Name 2"
              role="Role 2"
              classYear="Class Year: 2"
              image="put some image path here"
            />
            <MemberCard
              name="Name 3"
              role="Role 3"
              classYear="Class Year: 3"
              image="put some image path here"
            />
          </div>
        </section>


        {/* Section 3: Insights Fellows */}
        <section className="mb-10 px-5 py-20">
          <h2 className="mb-5 text-2xl font-semibold text-center border-b border-black">Insights Fellows</h2>

          {/* Grid of MemberCards for Insights Fellows */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
            <MemberCard
            name="Name 1"
            role="Role 1"
            classYear="Class Year: 1"
            image="put some image path here"
          />
          <MemberCard
            name="Name 2"
            role="Role 2"
            classYear="Class Year: 2"
            image="put some image path here"
          />
          <MemberCard
            name="Name 3"
            role="Role 3"
            classYear="Class Year: 3"
            image="put some image path here"
          />
          </div>
        </section>

      </main>
  );
}


