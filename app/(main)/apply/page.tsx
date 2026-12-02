"use client";

import BigSectionBlock from "../components/BigSectionBlock";
import BrandButton from "../components/BrandButton";
import PageHeader from "../components/PageHeader";
import QuestionAnswer from "../components/QuestionAnswer";
import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import SmallSectionBlock from "../components/SmallSectionBlock";
import Timeline from "../components/Timeline";
import type { Accent } from "../components/AccentLine";

const APPLICATION_FORM_URL =
    "https://docs.google.com/forms/d/e/1FAIpQLSfk9eXBnBSgxh62oKQs2_lX92V4CXZx5SoRkFKLxZLNFkf1Mg/viewform";

const SMALL_DESCRIPTION =
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
const BIG_DESCRIPTION =
    "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit.";

const WHY_GRC: Accent[] = ["steel", "navy", "maroon"];
const WHAT_WE_LOOK_FOR: Accent[] = ["steel", "maroon", "navy", "brown"];

const RECRUITMENT_STEPS = {
    fall: [
        { month: "September 10", title: "Student Activities Fair", subtitle: "Find us there" },
        { month: "September 12–14", title: "Information sessions", subtitle: "Learn more about GRC" },
        { month: "September 11–18", title: "Written application", subtitle: "Google Form on this website" },
        { month: "September 14–18", title: "Volunteer events", subtitle: "Highly encouraged" },
        { month: "Late September", title: "Interviews", subtitle: "Business attire recommended" },
        { month: "Late September", title: "Final decisions sent", subtitle: "" },
    ],
    spring: [
        { month: "Late January", title: "Application opens", subtitle: "" },
        { month: "Late January", title: "Information sessions", subtitle: "Learn more about GRC" },
        { month: "Late January", title: "Written application", subtitle: "Google Form on this website" },
        { month: "January", title: "Volunteer events", subtitle: "Highly encouraged" },
        { month: "January", title: "Interviews", subtitle: "Business attire recommended" },
        { month: "February", title: "Final decisions sent", subtitle: "" },
    ],
};

const FAQS = [
    { question: "What is the application deadline?", answer: "The application deadline is typically in late September for the fall semester and late January for the spring semester." },
    { question: "Do I need past experience?", answer: "Past experience is not required. Students from all backgrounds are welcome to apply!" },
    { question: "What does the application entail?", answer: "The application consists of a resume section as well as a few short essays. Insight Fellows will also be required to submit a writing piece." },
    { question: "How long does the application process take?", answer: "The application process typically takes 2-3 weeks from submission to final decision." },
];

export default function ApplyPage() {
    return (
        <main className="min-h-screen w-full">
            <PageHeader headerTitle="Apply" />

            <Section>
                <SectionHeading accent="navy">Why GRC?</SectionHeading>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {WHY_GRC.map((accent, i) => (
                        <SmallSectionBlock key={i} title="Lorem ipsum" description={SMALL_DESCRIPTION} accent={accent} />
                    ))}
                </div>
            </Section>

            <Section tone="surface">
                <SectionHeading accent="maroon">What we look for</SectionHeading>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {WHAT_WE_LOOK_FOR.map((accent, i) => (
                        <BigSectionBlock key={i} title="Lorem ipsum" description={BIG_DESCRIPTION} accent={accent} />
                    ))}
                </div>
            </Section>

            <div className="py-16 lg:py-24">
                <Timeline steps={RECRUITMENT_STEPS} title="Recruitment timeline" accent="brown" />
            </div>

            <Section tone="surface">
                <SectionHeading accent="navy">Application information</SectionHeading>
                <div className="mx-auto flex min-h-[400px] max-w-[935px] flex-col items-center justify-center gap-12 bg-white px-6 md:min-h-[500px] md:gap-16">
                    <p className="w-full max-w-[703px] text-center">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                    </p>
                    <BrandButton
                        size="lg"
                        onClick={() => window.open(APPLICATION_FORM_URL, "_blank", "noopener,noreferrer")}
                    >
                        Apply now
                    </BrandButton>
                </div>
            </Section>

            <Section>
                <SectionHeading accent="maroon">Frequently asked questions</SectionHeading>
                <div className="space-y-4">
                    {FAQS.map((faq) => (
                        <QuestionAnswer key={faq.question} question={faq.question} answer={faq.answer} />
                    ))}
                </div>
            </Section>
        </main>
    );
}
