import Image from "next/image";

interface PageHeaderProps {
    headerTitle: string;
}

export default function PageHeader({ headerTitle }: PageHeaderProps) {
    return (
        <section
            id="page-header"
            className="relative left-1/2 w-screen -ml-[50vw] h-100 bg-linear-to-tl from-[#112F65]/60 -from-10% to-[#112F65]/30 to-80% overflow-hidden flex items-end justify-end px-16 py-6"
        >
            <Image
                src="/GRC_globe.png"
                alt="GRC globe background"
                width={512}
                height={512}
                className="absolute top-1/2 -left-24 -translate-y-40 w-lg h-lg max-w-none object-contain"
            />
            <h1 className="text-white">{headerTitle}</h1>
        </section>
    );
}