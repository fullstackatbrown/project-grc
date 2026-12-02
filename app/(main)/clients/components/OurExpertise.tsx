import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import ArrowLinks from "../../home/components/ArrowLinks";
import { expertise } from "../data";

export default function OurExpertise() {
  return (
    <Section className="grid gap-12 md:grid-cols-2 md:gap-16">
      <div className="min-h-96 bg-grc-placeholder md:min-h-[640px]" aria-hidden="true" />
      <div>
        <SectionHeading accent="navy">Our expertise</SectionHeading>
        <div className="grid gap-10 sm:grid-cols-2">
          {expertise.map((area) => (
            <div key={area.title}>
              <h3 className="mb-4">{area.title}</h3>
              <ul className="list-disc space-y-1 pl-5">
                {area.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <ArrowLinks links={[{ label: "See a sample project", href: area.sampleHref }]} />
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
