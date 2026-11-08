import Image from "next/image";
import { latoLightItalic } from "../fonts";

export default function HomeHero() {
  return (
    <section id="page-header" className="relative left-1/2 w-screen -ml-[50vw] h-150 bg-[linear-gradient(240.95deg,#112f65,#3db2c1)] overflow-hidden flex items-end justify-end px-16 py-6">
      <Image
        src="/home/hero-globe.png"
        alt=""
        width={1596}
        height={1356}
        loading="eager"
        sizes="56vw"
        className="pointer-events-none absolute bottom-0 left-0 h-auto w-[55.42%] max-w-none"
      />
      <h1 className="absolute top-[32.875%] left-[33.194%] w-[66.042%]">
        <span
          className={`${latoLightItalic.className} absolute top-[-23.81%] left-[51.315%] text-[length:max(12px,2.778cqw)] leading-[1.5] tracking-[0.03em] whitespace-nowrap text-white`}
        >
          Brown University
        </span>
        <Image
          src="/brand/grc-wordmark.png"
          alt="GRC"
          width={1902}
          height={546}
          loading="eager"
          fetchPriority="high"
          sizes="66vw"
          className="block h-auto w-full"
        />
      </h1>
    </section>
  );
}
