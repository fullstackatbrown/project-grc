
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

export default function MemberCard({
  id,
  slug,
  title,
  metadata,
}: MemberCardProps) {
  const imageUrl = metadata.headshot?.imgix_url || metadata.headshot?.url;

  return (
    <div className="group relative mx-auto w-full max-w-[320px]">
      {/* Member Headshot */}
      <div className="relative aspect-[9/10] w-full overflow-hidden bg-[#737373] shadow-md">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={"Photo of " + title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-white">
            No Image Available
          </div>
        )}
      </div>

      {/* Member Information */}
      <div className="absolute bottom-2 right-2 z-10 w-[75%] bg-white px-3 py-2 text-center shadow-md">
        <h3 className="text-sm font-bold leading-tight text-black">
          {title}
        </h3>

        <p className="text-xs leading-tight text-gray-800">
          {metadata.role}
        </p>

        <p className="text-[10px] italic leading-tight text-gray-500">
          {metadata.year ?? "Year unavailable"}
        </p>
      </div>
    </div>
  );
}