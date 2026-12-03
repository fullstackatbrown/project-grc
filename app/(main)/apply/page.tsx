"use client";

import BigSectionBlock from "../components/BigSectionBlock";
import BrandButton from "../components/BrandButton";
import PageHeader from "../components/PageHeader";
import QuestionAnswer from "../components/QuestionAnswer";
import Section from "../components/Section";
import SectionHeading from "../components/SectionHeading";
import SmallSectionBlock from "../components/SmallSectionBlock";
import Timeline from "../components/Timeline";
import {
    APPLICATION_FORM_URL,
    BIG_DESCRIPTION,
    FAQS,
    RECRUITMENT_STEPS,
    SMALL_DESCRIPTION,
    WHAT_WE_LOOK_FOR,
    WHY_GRC,
} from "./data";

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

            <Timeline steps={RECRUITMENT_STEPS} title="Recruitment timeline" accent="brown" />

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
