import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import ArrowLinks from "../../home/components/ArrowLinks";
import { expertise, sampleProjectsHref } from "../data";

export default function OurExpertise() {
  return (
    <Section tone="surface">
      <SectionHeading accent="navy">Our expertise</SectionHeading>
      <div className="grid gap-10 sm:grid-cols-2">
        {expertise.map((area) => (
          <div key={area.title}>
            <h3 className="mb-4">{area.title}</h3>
            <ul className="list-disc pl-5 marker:text-grc-navy">
              {area.bullets.map((bullet) => (
                <li key={bullet}>
                  <p className="text-base leading-8 font-light tracking-[0.03em] md:text-[20px]">
                    {bullet}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-10">
        <ArrowLinks links={[{ label: "See sample projects", href: sampleProjectsHref }]} />
      </div>
    </Section>
  );
}
