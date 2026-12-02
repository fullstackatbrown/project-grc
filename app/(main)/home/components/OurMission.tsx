import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import ArrowLinks from "./ArrowLinks";
import LogoMosaic from "./LogoMosaic";
import { ourMission } from "../data";

export default function OurMission() {
  return (
    <Section tone="surface" className="grid items-start gap-12 lg:grid-cols-[680fr_500fr] lg:gap-15">
      <div className="lg:order-2">
        <SectionHeading accent={ourMission.accent}>{ourMission.heading}</SectionHeading>
        <p className="max-w-[470px]">{ourMission.body}</p>
        <ArrowLinks links={ourMission.links} />
      </div>
      <div className="lg:order-1 lg:mt-1">
        <LogoMosaic />
        <p className="mt-5 text-sm leading-[1.5] font-light tracking-[0.03em] text-grc-muted italic">
          {ourMission.caption}
        </p>
      </div>
    </Section>
  );
}
