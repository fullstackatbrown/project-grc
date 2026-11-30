"use client";

import Image from "next/image";
import type { Client } from "@/types/client";
import AccentLine from "../../components/AccentLine";
import LogoLoop, { type LogoItem } from "../../components/reactbits/LogoLoop";
import { pastClients } from "../data";

function toLogoItem(client: Client): LogoItem {
  const image = client.metadata?.image;

  if (!image?.url) {
    return {
      node: (
        <div className="flex size-[200px] items-center justify-center rounded-2xl bg-[#d9d9d9] p-6 text-center font-medium text-[#112F65]">
          {client.title}
        </div>
      ),
      title: client.title,
    };
  }

  return {
    node: (
      <div className="relative size-[200px] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white p-6">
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
    <div className="size-[200px] rounded-2xl bg-[#d9d9d9]">
      <span className="sr-only">{client.name}</span>
    </div>
  ),
  title: client.name,
}));

export default function PastClients({ clients }: { clients: Client[] }) {
  const logos = clients.length > 0 ? clients.map(toLogoItem) : placeholderLogos;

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
