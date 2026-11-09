"use client";

import AccentLine from "../../components/AccentLine";
import LogoLoop, { type LogoItem } from "../../components/reactbits/LogoLoop";
import { pastClients } from "../data";

const logos: LogoItem[] = pastClients.map((client) => ({
  node: (
    <div className="size-[200px] rounded-2xl bg-[#d9d9d9]">
      <span className="sr-only">{client.name}</span>
    </div>
  ),
  title: client.name,
}));

export default function PastClients() {
  return (
    <section className="overflow-hidden py-24">
      <div className="mx-auto flex w-[min(100%-32px,1200px)] flex-col items-center text-center">
        <AccentLine color="#112F65" />
        <h2>Past Clients</h2>
      </div>
      <LogoLoop
        logos={logos}
        speed={60}
        logoHeight={200}
        gap={32}
        pauseOnHover
        fadeOut
        fadeOutColor="#ffffff"
        scaleOnHover
        ariaLabel="Past clients"
      />
    </section>
  );
}
