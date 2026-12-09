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
    APPLICATION_INFO,
    FAQS,
    RECRUITMENT_STEPS,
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
                    {WHY_GRC.map(({ title, description, accent }) => (
                        <SmallSectionBlock
                            key={title}
                            title={title}
                            description={description}
                            accent={accent}
                        />
                    ))}
                </div>
            </Section>

            <Section tone="surface">
                <SectionHeading accent="maroon">What we look for</SectionHeading>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {WHAT_WE_LOOK_FOR.map(({ title, description, accent }) => (
                        <BigSectionBlock
                            key={title}
                            title={title}
                            description={description}
                            accent={accent}
                        />
                    ))}
                </div>
            </Section>

            <Timeline steps={RECRUITMENT_STEPS} title="Recruitment timeline" accent="brown" />

            <Section tone="surface">
                <SectionHeading accent="navy">Application information</SectionHeading>
                <div className="mx-auto flex min-h-[400px] max-w-[935px] flex-col items-center justify-center gap-12 bg-white px-6 md:min-h-[500px] md:gap-16">
                    <p className="w-full max-w-[703px] text-center">
                        {APPLICATION_INFO}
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
