import Image from "next/image";

interface MemberCardProps {
  id: string;
  slug: string;
  title: string;
  metadata: {
    role: string;
    bio?: string | null;
    year?: number | null;
    headshot?: {
      url: string;
      imgix_url: string;
    } | null;
    linkedin?: string | null;
  };
}

export default function MemberCard({ id, slug, title, metadata }: MemberCardProps) {
  const imageUrl = metadata.headshot?.imgix_url || metadata.headshot?.url;

  return (
    <div className="group relative mx-auto w-full max-w-[250px] pt-5">
      <div className="relative aspect-[3/3.5] overflow-hidden bg-[#737373]">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={"Photo of " + title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 250px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white">
            No Image Available
          </div>
        )}
      </div>

      <div className="absolute bottom-2 right-2 z-0 ml-auto w-[70%] bg-[#D8D8D8] px-2 py-3 text-center shadow-sm">
        <h3 className="text-sm font-bold text-black">
          {title}
        </h3>

        <p className="text-xs text-gray-800">
          {metadata.role}
        </p>

        <p className="text-xs text-gray-600">
          {metadata.year ?? "Year unavailable"}
        </p>
      </div>
    </div>
  );
}
