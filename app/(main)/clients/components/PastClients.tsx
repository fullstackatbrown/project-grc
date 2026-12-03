"use client";

import Image from "next/image";
import type { Client } from "@/types/client";
import { CONTAINER } from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import LogoLoop, { type LogoItem } from "../../components/reactbits/LogoLoop";
import { pastClients } from "../data";

function toLogoItem(client: Client): LogoItem {
  const image = client.metadata?.image;

  if (!image?.url) {
    return {
      node: (
        <div className="flex size-[200px] items-center justify-center rounded-2xl bg-grc-placeholder p-6 text-center font-bold text-grc-navy">
          {client.title}
        </div>
      ),
      title: client.title,
    };
  }

  return {
    node: (
      <div className="relative size-[200px] overflow-hidden rounded-2xl border border-grc-border bg-white p-6">
        <div className="relative size-full">
          <Image
            src={image.url}
            alt={`${client.title} logo`}
            fill
            sizes="200px"
            className="object-contain"
          />
        </div>
      </div>
    ),
    title: client.title,
  };
}

const placeholderLogos: LogoItem[] = pastClients.map((client) => ({
  node: (
    <div className="size-[200px] rounded-2xl bg-grc-placeholder">
      <span className="sr-only">{client.name}</span>
    </div>
  ),
  title: client.name,
}));

export default function PastClients({ clients }: { clients: Client[] }) {
  const logos = clients.length > 0 ? clients.map(toLogoItem) : placeholderLogos;

  return (
    <section className="overflow-hidden bg-grc-surface py-16 lg:py-24">
      <div className={CONTAINER}>
        <SectionHeading accent="navy" align="center">Past clients</SectionHeading>
      </div>
      <LogoLoop
        logos={logos}
        speed={60}
        logoHeight={200}
        gap={32}
        pauseOnHover
        fadeOut
        fadeOutColor="var(--color-grc-surface)"
        scaleOnHover
        ariaLabel="Past clients"
      />
    </section>
  );
}
