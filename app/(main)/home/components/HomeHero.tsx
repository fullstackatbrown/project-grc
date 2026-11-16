import Image from "next/image";

export default function HomeHero() {
    return (
        <section
            id="page-header"
            className="relative left-1/2 w-screen -ml-[50vw] h-150 bg-[linear-gradient(240.95deg,#112f65,#3db2c1)] overflow-hidden flex items-center justify-center px-16 py-6"
        >
            <Image
                src="/home/hero-globe.png"
                alt=""
                width={600}
                height={600}
                loading="eager"
                className="pointer-events-none absolute bottom-0 left-0"
            />
            <Image
                src="/brand/grc-wordmark.png"
                alt="GRC"
                width={700}
                height={350}
                loading="eager"
                fetchPriority="high"
            />
        </section>
    );
}
