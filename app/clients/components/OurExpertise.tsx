import Link from "next/link";
import AccentLine from "../../components/AccentLine";
import { expertise } from "../data";

export default function OurExpertise() {
  return (
    <section className="py-24">
      <div className="mx-auto grid w-[min(100%-32px,1200px)] gap-12 md:grid-cols-2 md:gap-16">
        <div className="min-h-96 bg-[#d9d9d9] md:min-h-[640px]" aria-hidden="true" />
        <div>
          <AccentLine color="#112F65" />
          <h2>Our Expertise</h2>
          <div className="grid gap-10 sm:grid-cols-2">
            {expertise.map((area) => (
              <div key={area.title}>
                <h3 className="mb-4">{area.title}</h3>
                <ul className="mb-4 list-disc space-y-1 pl-5">
                  {area.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <Link href={area.sampleHref} className="font-semibold text-[#112F65] underline-offset-4 hover:underline">
                  See a sample project →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
