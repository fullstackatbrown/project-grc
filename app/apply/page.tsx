"use client";
import AccentLine from "../components/AccentLine";
import BigSectionBlock from "../components/BigSectionBlock";
import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import SmallSectionBlock from "../components/SmallSectionBlock";
import SpecularButton from "../components/reactbits/SpecularButton";
import Timeline from "../components/Timeline"; 
import QuestionAnswer from "../components/QuestionAnswer";

export default function ApplyPage(){
    return (
        <main className = "min-h-screen">
            <PageHeader headerTitle = "Apply!" />
            <section className = "m-25">
                <AccentLine color = "#112F65" /> 
                <h2> Why GRC? </h2>
                <div className = "mt-[70px] grid grid-cols-3 gap-6">
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#327894"
                    />
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#112F65"
                    />
                    <SmallSectionBlock
                        title = "Lorem Ipsum"
                        description = "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua."
                        color = "#711A35"
                    />
                </div>

            </section>
            <section className = "bg-[#F5F5F5]" >
            <div className = "m-25 py-25">
                <AccentLine color = "#112F65" />
                <h2> What We Look For </h2>
                <div className = "mt-[50px] grid grid-cols-2 grid-rows-2  ">
                    <BigSectionBlock
                        title = "Lorem Ipsum"
                        description = "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit."
                        color = "#327894"
                        />
                    <BigSectionBlock
                        title = "Lorem Ipsum"
                        description = "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit."
                        color = "#711A35"
                        />
                    <BigSectionBlock
                        title = "Lorem Ipsum"
                        description = "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit."
                        color = "#112F65"
                        />
                    <BigSectionBlock
                        title = "Lorem Ipsum"
                        description = "Proin id nisl at velit ornare luctus. Fusce nec tincidunt urna, quis condimentum mi. Curabitur eget scelerisque velit."
                        color = "#4E3629"
                        />
                </div>
            </div>
            </section>

            <section>
                <div className = "mx-25 mt-0 pt-0">
                    <div>
                        <Timeline steps = {{
                            fall: [
                                { month: "September 10", title: "Students Activity Fair", subtitle: "Find us there!" },
                                { month: "September 12 - 14", title: "Information Sessions", subtitle: "Learn more about GRC" },
                                { month: "September 11th-18th", title: "Written Application", subtitle: "Google Form Available On Website" },
                                { month: "September 14th-18th", title: "Volunteer Events", subtitle: "Highly encouraged"},
                                { month: "Late September", title: "Interviews", subtitle: "Business Atire Recommended" },
                                { month: "Late September", title: "Final Decisions Sent Out", subtitle: "" },
                            ],
                            spring: [
                               { month: "Late January", title: "Application Opens", subtitle: "" },
                                { month: "Late January", title: "Information Sessions", subtitle: "Learn more about GRC" },
                                { month: "Late January", title: "Written Application", subtitle: "Google Form Available On Website" },
                                { month: "January", title: "Volunteer Events", subtitle: "Highly encouraged" },
                                { month: "January", title: "Interviews", subtitle: "Business Attire Recommended" },
                                { month: "February", title: "Final Decisions Sent Out", subtitle: ""},
                            ]
                        }} title = "Recruitment Timeline" color = "#4E3629" />
                            
                    </div>
                </div>

            </section>


            <section className = "bg-[#F5F5F5] py-25">
                <div className = "mx-25">
                    <div className = "mt-[0px]">
                        <AccentLine color = "#112F65"/>
                        <h2> Application Information </h2>
                        <div className = "mt-[70px] w-[935px] h-[605px] bg-[#FFFFFF] mx-auto flex flex-col items-center pb-8">
                            <div className = "flex-1 flex items-center justify-center">
                                <p className = "text-center max-w-[703px]"> Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. </p>
                            </div>
                            <SpecularButton
                            size="lg"
                            tint="#112F65"
                            tintOpacity={0.9}
                            textColor="#ffffff"
                            lineColor="#ffffff"
                            baseColor="#112F65"
                            onClick={() => 
                                window.open("https://docs.google.com/forms/d/e/1FAIpQLSfk9eXBnBSgxh62oKQs2_lX92V4CXZx5SoRkFKLxZLNFkf1Mg/viewform", "_blank", "noopener,noreferrer")}
                        >
                            {"Apply Now!"}
                        </SpecularButton>
                        </div>
                     </div>
                </div>

            </section>

            <section className = "m-25">
                <AccentLine color = "#711A35" />
                <h2> Frequently Asked Questions </h2>
                <div className = "mt-[70px] space-y-4">
                    <QuestionAnswer question = "What is the application deadline?" answer = "The application deadline is typically in late September for the fall semester and late January for the spring semester." />
                    <QuestionAnswer question = "Do I need past experience?" answer = "Past experience is not required. Students from all backgrounds are welcome to apply!" />
                    <QuestionAnswer question = "What does the application entail?" answer = "The application consists of a resume section as well as a few short essays. Insight Fellows will also be required to submit a writing piece." />
                    <QuestionAnswer question = "How long does the application process take?" answer = "The application process typically takes 2-3 weeks from submission to final decision." />
                </div>
            </section>

        </main>
    )
}

