import Image from "next/image";

interface MemberCardProps {
  title: string;
  metadata: {
    role: string;
    year?: number | null;
    headshot?: {
      url: string;
      imgix_url: string;
    } | null;
  };
}

export default function MemberCard({ title, metadata }: MemberCardProps) {
  const imageUrl = metadata.headshot?.imgix_url || metadata.headshot?.url;

  return (
    <article className="group w-full">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-grc-placeholder">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={`Photo of ${title}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
            className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-grc-muted">No photo yet</div>
        )}
      </div>
      <h3 className="mt-5 mb-2">{title}</h3>
      <p className="text-sm font-bold leading-normal text-grc-teal-dark">{metadata.role}</p>
      {metadata.year && <p className="text-grc-muted">Class of {metadata.year}</p>}
    </article>
  );
}
