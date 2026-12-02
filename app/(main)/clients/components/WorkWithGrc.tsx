"use client";

import { useRouter } from "next/navigation";
import BrandButton from "../../components/BrandButton";
import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import { workWithGrc } from "../data";

export default function WorkWithGrc() {
  const router = useRouter();

  return (
    <Section tone="surface" className="grid gap-12 md:grid-cols-2 md:gap-16">
      <div className="aspect-[4/3] bg-grc-placeholder" aria-hidden="true" />
      <div>
        <SectionHeading accent="navy">{workWithGrc.heading}</SectionHeading>
        <p className="mb-10">{workWithGrc.body}</p>
        <BrandButton onClick={() => router.push(workWithGrc.ctaHref)}>{workWithGrc.ctaLabel}</BrandButton>
      </div>
    </Section>
  );
}
