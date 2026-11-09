import { testimonial } from "../data";

// Sized in vw so it scales with the Figma-proportioned header it sits in.
export default function Testimonial() {
  return (
    <div className="relative h-full w-full bg-[#d9d9d9] px-[2.15vw] pt-[2.2vw]">
      <blockquote className="font-serif leading-[1.4]" style={{ fontSize: "2vw" }}>
        “{testimonial.quote}”
      </blockquote>
      <p
        className="absolute right-[2.9vw] bottom-[2.4vw] font-bold leading-none"
        style={{ fontSize: "1.5vw" }}
      >
        {testimonial.clientName}
      </p>
    </div>
  );
}
