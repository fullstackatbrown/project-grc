import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import LogoMosaic from "./LogoMosaic";
import { whereWeGo } from "../data";

export default function WhereWeGo() {
  return (
    <Section className="grid items-start gap-12 lg:grid-cols-[500fr_680fr] lg:gap-15">
      <div>
        <SectionHeading accent={whereWeGo.accent}>{whereWeGo.heading}</SectionHeading>
        <p className="max-w-[450px]">{whereWeGo.body}</p>
      </div>
      <LogoMosaic className="lg:mt-1" />
    </Section>
  );
}
