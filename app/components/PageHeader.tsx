import Image from "next/image";

interface PageHeaderProps {
    headerTitle: string;
}

export default function PageHeader({ headerTitle }: PageHeaderProps) {
    return (
        <section
            id="page-header"
            className="relative isolate flex min-h-64 items-end justify-end overflow-hidden bg-[linear-gradient(240.95deg,#112f65,#3db2c1)] px-4 py-6 sm:px-8 md:min-h-100 md:px-16"
        >
            <Image
                src="/GRC_globe.png"
                alt="GRC globe background"
                width={512}
                height={512}
                className="absolute top-1/2 -left-40 md:-left-24 -z-10 -translate-y-20 md:-translate-y-40 w-lg h-lg max-w-none object-contain"
            />
            {/* Fluid size: scales with the viewport, wraps instead of overflowing. */}
            <h1 className="text-right text-[clamp(2.5rem,11vw,10rem)] text-balance wrap-break-word text-white">
                {headerTitle}
            </h1>
        </section>
    );
}