import Image from "next/image";
import Section from "../../components/Section";
import SectionHeading from "../../components/SectionHeading";
import ArrowLinks from "./ArrowLinks";
import { ourPeople } from "../data";

export default function OurPeople() {
  return (
    <Section>
      <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-10">
        <div>
          <SectionHeading accent={ourPeople.accent}>{ourPeople.heading}</SectionHeading>
          <p className="max-w-[470px]">{ourPeople.body}</p>
          <ArrowLinks links={ourPeople.links} />
        </div>
        <Image
          src={ourPeople.photo.src}
          alt={ourPeople.photo.alt}
          width={ourPeople.photo.width}
          height={ourPeople.photo.height}
          sizes="(min-width: 1024px) 600px, 100vw"
          className="h-auto w-full lg:mt-1"
        />
      </div>

      <ul className="mt-15 grid gap-10 md:grid-cols-3 md:gap-15">
        {ourPeople.roles.map((role) => (
          <li key={role.title}>
            <h3 className="mb-3 leading-[1.5]">{role.title}</h3>
            <p>{role.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
