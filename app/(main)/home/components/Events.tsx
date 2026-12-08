import Image from "next/image";
import type { GRCEvent } from "@/types/event";
import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import { events as copy } from "../data";

const ROW = "mt-10 grid w-full max-w-[1200px] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
const CARD = "relative aspect-[4/5] w-full overflow-hidden";

export default function Events({ events }: { events: GRCEvent[] }) {
  const photos = events
    .flatMap((event) => {
      const src = event.metadata.image?.url;
      return src ? [{ id: event.id, title: event.title, src }] : [];
    })

  return (
    <Section tone="surface" className="flex flex-col items-center text-center">
      <SectionHeading accent={copy.accent} align="center">{copy.heading}</SectionHeading>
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
            <div key={i} className={`${CARD} bg-grc-placeholder`} />
          ))}
        </div>
      )}
    </Section>
  );
}
