type InsightCardProps = {
    title: string;
    description?: string;
    date?: string;
    href?: string;
};

export default function InsightCard({
    title,
    description,
    date,
    href,
}: InsightCardProps) {
    return (
        <article className="w-full ">
            <h3>{title}</h3>
            {date && <time>{date}</time>}
            {description && <p>{description}</p>}
            {href && <a href={href}>Learn more</a>}
        </article>
    );
}