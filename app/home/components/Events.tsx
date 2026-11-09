import Image from "next/image";
import type { GRCEvent } from "@/types/event";
import AccentLine from "../../components/AccentLine";
import { events as copy } from "../data";

const ROW =
  "mt-10 flex w-full max-w-[1090px] flex-col items-center gap-10 sm:flex-row sm:justify-center sm:gap-6 lg:gap-[65px]";
const CARD = "relative aspect-[4/5] w-full max-w-[320px] overflow-hidden sm:flex-1";

export default function Events({ events }: { events: GRCEvent[] }) {
  const photos = events
    .flatMap((event) => {
      const src = event.metadata.image?.url;
      return src ? [{ id: event.id, title: event.title, src }] : [];
    })
    .slice(0, 3);

  return (
    <section className="bg-[#f5f5f5] py-24">
      <div className="mx-auto flex w-[min(100%-32px,1240px)] flex-col items-center text-center">
        <AccentLine color={copy.accent} />
        <h2>{copy.heading}</h2>
        <p className="mt-1.5 max-w-[500px]">{copy.body}</p>

        {photos.length > 0 ? (
          <ul className={ROW}>
            {photos.map((photo) => (
              <li key={photo.id} className={CARD}>
                <Image
                  src={photo.src}
                  alt={photo.title}
                  fill
                  sizes="(min-width: 640px) 320px, 100vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className={ROW} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`${CARD} bg-linear-to-b from-[#c66666] to-[#6f9eb2]`} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
