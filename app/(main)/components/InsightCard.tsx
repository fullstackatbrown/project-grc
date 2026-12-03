import Link from "next/link";

type InsightCardProps = {
    date: string;
    title: string;
    description: string;
    href?: string;
};

export default function InsightCard({
    title,
    description,
    date,
    href,
}: InsightCardProps) {
    const article = (
        <article>
            <p className="text-[16px]">{date}</p>
            <h3 className="mb-2 group-hover:text-grc-teal-dark group-hover:underline">
                {title}
            </h3>
            <p className="text-[18px] leading-7">{description}</p>
        </article>
    );

    if (!href) return article;

    return (
        <Link href={href} className="group cursor-pointer">
            {article}
        </Link>
    );
}
