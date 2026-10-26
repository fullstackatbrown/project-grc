"use client";

import { useRouter } from "next/navigation";
import AccentLine from "../../components/AccentLine";
import SpecularButton from "../../components/reactbits/SpecularButton";
import { workWithGrc } from "../data";

export default function WorkWithGrc() {
  const router = useRouter();

  return (
    <section className="bg-[#efefef] py-24">
      <div className="mx-auto grid w-[min(100%-32px,1200px)] items-center gap-12 md:grid-cols-2 md:gap-16">
        <div className="aspect-[4/3] bg-[#d9d9d9]" aria-hidden="true" />
        <div>
          <AccentLine color="#112F65" />
          <h2>{workWithGrc.heading}</h2>
          <p className="mb-10">{workWithGrc.body}</p>
          <SpecularButton
            size="md"
            tint="#112F65"
            tintOpacity={0.9}
            textColor="#ffffff"
            lineColor="#ffffff"
            baseColor="#112F65"
            onClick={() => router.push(workWithGrc.ctaHref)}
          >
            {workWithGrc.ctaLabel}
          </SpecularButton>
        </div>
      </div>
    </section>
  );
}
