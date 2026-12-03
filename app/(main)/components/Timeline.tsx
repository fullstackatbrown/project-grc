"use client";

import { Fragment, useEffect, useRef, useState } from "react";

import BrandButton from "./BrandButton";
import SectionHeading from "./SectionHeading";
import { CONTAINER } from "./Section";
import type { Accent } from "./AccentLine";

type Semester = "fall" | "spring";

type ProcessStep =  {
    month: string;
    title: string;
    subtitle: string; 
}

interface TimelineProps{
    steps: {
        fall: ProcessStep[];
        spring: ProcessStep[];
    }
    accent: Accent;
    title: string;
}

const NAVBAR_HEIGHT = 95;
const STEP_WIDTH = 640;
const GUTTER = "max(16px, calc((100% - 1200px) / 2))";

function SemesterToggle({
  semester,
  onChange,
}: {
  semester: Semester;
  onChange: (s: Semester) => void;
}) {
  return (
    <div className="flex gap-4">
      {(["fall", "spring"] as const).map((s) => (
        <BrandButton
          key={s}
          size="sm"
          variant={semester === s ? "solid" : "soft"}
          aria-pressed={semester === s}
          onClick={() => onChange(s)}
        >
          {s === "fall" ? "Fall" : "Spring"}
        </BrandButton>
      ))}
    </div>
  );
}

function Header({
  semester, title, accent,
  onChange,
}: {
  semester: Semester;
  title: string;
  accent: Accent;
  onChange: (s: Semester) => void;
}) {
  return (
    <div className={CONTAINER}>
      <SectionHeading accent={accent}>{title}</SectionHeading>
      <SemesterToggle semester={semester} onChange={onChange} />
    </div>
  );
}

export default function Timeline({ steps, title, accent }: TimelineProps) {
  const [semester, setSemester] = useState<Semester>("fall");
  const [pinned, setPinned] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPinned(md.matches && !reduce.matches);
    update();
    md.addEventListener("change", update);
    reduce.addEventListener("change", update);
    return () => {
      md.removeEventListener("change", update);
      reduce.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const section = sectionRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;
    if (!section || !sticky || !track) return;

    let maxShift = 0;
    let raf = 0;

    const apply = () => {
      raf = 0;
      const scrollable = section.offsetHeight - sticky.offsetHeight;
      const progress =
        scrollable > 0
          ? Math.min(
              1,
              Math.max(
                0,
                (NAVBAR_HEIGHT - section.getBoundingClientRect().top) / scrollable,
              ),
            )
          : 0;
      track.style.transform = `translateX(${-progress * maxShift}px)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const measure = () => {
      maxShift = Math.max(0, track.offsetLeft + track.offsetWidth - sticky.clientWidth);
      section.style.height = `${sticky.offsetHeight + maxShift}px`;
      schedule();
    };

    const ro = new ResizeObserver(measure);
    ro.observe(sticky);
    ro.observe(track);
    window.addEventListener("scroll", schedule, { passive: true });
    measure();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", schedule);
      section.style.height = "";
      track.style.transform = "";
    };
  }, [pinned]);

  if (!pinned) {
    return (
      <section className="py-16 lg:py-24">
        <Header semester={semester} onChange={setSemester} title={title} accent={accent} />
        <ol className="mx-auto mt-16 w-[min(100%-32px,1200px)] border-l-2 border-grc-navy pl-8">
          {steps[semester]?.map((step) => (
            <li key={step.title} className="relative pb-10 last:pb-0">
              <span className="absolute -left-[41px] top-1 size-4 rounded-full bg-grc-navy" />
              <p className="mb-1 text-sm font-bold text-grc-teal-dark">
                {step.month}
              </p>
              <h3>{step.title}</h3>
              <p className="text-grc-muted">{step.subtitle}</p>
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section ref={sectionRef}>
      <div
        ref={stickyRef}
        className="sticky overflow-hidden py-16 lg:py-24"
        style={{ top: NAVBAR_HEIGHT }}
      >
        <Header semester={semester} onChange={setSemester} title={title} accent={accent} />
        <div className="relative mt-12" style={{ paddingLeft: GUTTER }}>
          <div
            ref={trackRef}
            className="grid w-max will-change-transform"
            style={{
              gridTemplateColumns: `repeat(${steps[semester]?.length ?? 0}, ${STEP_WIDTH}px)`,
              gridTemplateRows: "auto 16px auto",
              paddingRight: 80,
            }}
          >
            <div className="relative" style={{ gridColumn: "1 / -1", gridRow: 2 }}>
              <div className="absolute -inset-x-[100vw] top-1/2 h-0.5 -translate-y-1/2 bg-grc-navy" />
            </div>
            {steps[semester]?.map((step, i) => {
              const above = i % 2 === 0;
              return (
                <Fragment key={step.title}>
                  <div
                    className={`relative w-[260px] ${above ? "self-end pb-12" : "pt-12"}`}
                    style={{ gridColumn: i + 1, gridRow: above ? 1 : 3 }}
                  >
                    <div className={`absolute left-[7px] h-12 w-px bg-grc-navy ${above ? "bottom-0" : "top-0"}`} />
                    <p className="mb-2 text-sm font-bold text-grc-teal-dark">{step.month}</p>
                    <h3 className="mb-2">{step.title}</h3>
                    <p className="text-grc-muted">{step.subtitle}</p>
                  </div>
                  <span
                    className="relative size-4 rounded-full bg-grc-navy"
                    style={{ gridColumn: i + 1, gridRow: 2 }}
                  />
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
