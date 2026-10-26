import Image from "next/image";
import type { ReactNode } from "react";

interface ClientsHeroProps {
  title: string;
  children?: ReactNode;
}

// Figma-proportioned hero: the whole block keeps a fixed 2000:940 aspect ratio and every
// element is positioned in % / vw, so it scales as one image at any viewport size.
export default function ClientsHero({ title, children }: ClientsHeroProps) {
  return (
    <section id="page-header" className="relative aspect-2000/940 w-full overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-[59.5%] bg-[#d9d9d9]" />
      <h1
        className="absolute right-[4.75%] bottom-[calc(40.5%-1.4vw)] z-[1] text-white"
        style={{ fontSize: "13.9vw" }}
      >
        {title}
      </h1>
      <div className="absolute top-[65.6%] left-[4.25%] right-[5.1%] h-[24.4%]">{children}</div>
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          clipPath:
            "polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, 4.25% 65.6%, 4.25% 90%, 94.9% 90%, 94.9% 65.6%, 4.25% 65.6%)",
        }}
      >
        <Image
          src="/GRC_globe.png"
          alt="GRC globe background"
          width={512}
          height={512}
          className="absolute top-[1.6vw] -left-[4.3vw] w-[66vw] max-w-none object-contain"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{ clipPath: "inset(65.6% 5.1% 10% 4.25%)" }}
        aria-hidden="true"
      >
        <Image
          src="/GRC_globe.png"
          alt=""
          width={512}
          height={512}
          className="absolute top-[1.6vw] -left-[4.3vw] w-[66vw] max-w-none object-contain blur-[6px]"
        />
      </div>
    </section>
  );
}
