"use client";
import SpecularButton from "./reactbits/SpecularButton";
import { useState, type SubmitEvent } from "react";

export default function Footer() {
    const date = new Date();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    async function handleNewsletterSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        const form = event.currentTarget;
        const email = new FormData(form).get("email");

        setIsSubmitting(true);
        setMessage("");

        try {
            const response = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
        });

        if (!response.ok) {
            setMessage(
                response.status === 400
                ? "Enter a valid email address."
                : "Signup is unavailable right now. Please try again later.",
            );
        return;
        } 

        form.reset();
        setMessage("Thanks! If confirmation is needed, check your inbox for an email.");
            } catch {
        setMessage("Could not send your signup. Please try again.");
            } finally {
        setIsSubmitting(false);
        }
    }

    return (
        <footer className="bg-linear-160 from-[#17396b] via-[#165281] to-[#39b0bd] text-white">
            <div className="flex flex-col gap-5 my-10 mx-10 md:mx-25 xl:max-w-5xl xl:mx-auto">
                <h3>About</h3>

                <p className="text-[16px] leading-6">
                    Founded in Fall of 2020, GRC Brown is an innovative,
                    student-run consulting group and think tank at Brown
                    University. We offer advisory and analytics solutions
                    covering a wide range of disciplines, including business
                    development, revenue enhancement, and new market expansion.
                </p>

                <h3>Contact us</h3>

                <p className="text-[16px] leading-6">
                    For inquiries, please email us at{" "}
                    <a
                        href="mailto:grcbrown@brown.edu"
                        target="_blank"
                        className="font-semibold"
                    >
                        grcbrown@brown.edu
                    </a>
                    . You can also find us on Instagram:{" "}
                    <a
                        href="https://www.instagram.com/grcbrownu"
                        target="_blank"
                        className="font-semibold"
                    >
                        @grcbrownu
                    </a>
                    .
                </p>

                <h3>
                    Subscribe to our newsletter
                </h3>
                <p className="text-[16px] leading-6">
                    Get the latest insights articles, events, and news from
                    GRC Brown delivered to your inbox.
                </p>
                <form className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center" onSubmit={handleNewsletterSubmit}>
                    <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                    </label>
                    <input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        maxLength={254}
                        disabled={isSubmitting}
                        placeholder="you@example.com"
                        className="min-h-12 w-full flex-1 rounded-sm bg-white px-5 text-[16px] text-[#112F65] placeholder:text-[#687066] focus:outline-2 focus:outline-offset-2 focus:outline-white sm:max-w-md"
                    />
                    <SpecularButton
                        type="submit"
                        size="md"
                        tint="#112F65"
                        tintOpacity={0.9}
                        textColor="#ffffff"
                        lineColor="#ffffff"
                        baseColor="#112F65"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Submitting…" : "Subscribe"}
                    </SpecularButton>
                </form>

                <div className={message ? "mb-4 text-sm" : "sr-only"} role="status">
                    {message}
                </div>

                <hr className="border-t border-white/30 mb-4" />

                <p className="text-sm leading-6">
                    The content of UCS recognized student group websites is
                    generated independently from Brown University. The
                    statements, views, opinions, and information contained in
                    the publication are personal to those of the authors and
                    student group and do not necessarily reflect those of Brown
                    University. The publication is not reviewed, approved, or
                    endorsed by Brown University or its faculty or staff.
                </p>

                <p className="text-sm">
                    &copy; GRC Brown {date.getFullYear()}. All rights reserved.
                    Developed by{" "}
                    <a
                        href="https://www.fullstackatbrown.com/"
                        target="_blank"
                        className="font-semibold"
                    >
                        Full Stack at Brown
                    </a>
                    .
                </p>
            </div>
        </footer>
    );
}
