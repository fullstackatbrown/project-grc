"use client";

import PageHeader from "../components/PageHeader";
import { useState, type FormEvent } from "react";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

const initialState: FormState = { name: "", email: "", subject: "", message: "" };

function isValidEmail(value: string) {
  return value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function ContactPage() {
  const [form, setForm] = useState<FormState>(initialState);
  const [emailTouched, setEmailTouched] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(false);

  const emailValid = isValidEmail(form.email);

  function handleChange<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailTouched(true);
    if (!form.name || !form.email || !form.message || !isValidEmail(form.email)) {
      return;
    }

    setError(false);
    //above is same as before
    //post request to api/contact route
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setSubmitted(true);
      setForm(initialState);
    } catch {
      setError(true);
    }
  }

  return (
    <main className="min-h-screen">
      <PageHeader headerTitle="Contact Us" />
      <section className="mx-auto grid  grid-cols-1 w-[min(100%-32px,1200px)] items-stretch gap-8 py-16 md:grid-cols-2 md:gap-12">
        <div className="flex h-full flex-col items-start gap-6">
          <div className="mx-auto w-full max-w-[554px] flex-1 bg-[#d9d9d9] mr-auto" aria-hidden="true" />
              <p className="text-center w-full max-w-[554px] shrink-0 text-[15px] text-[var(--muted)]">
                Prefer email? Reach us directly at{" "}
                <a className="text-[var(--blue)] font-bold underline underline-offset-[3px]" href="mailto:grcbrown@brown.edu">
                  grcbrown@brown.edu
                </a>
              </p>
        </div>
        

      <div className="mx-auto px-4 sm:px-6 md:px-8 lg:px-12 w-full h-full max-w-[554px] box-border rounded-2xl border border-[var(--line)] bg-white shadow-[0_1px_3px_rgba(16,16,16,0.06)]">
        <form onSubmit={handleSubmit} noValidate className = "flex flex-col justif-center gap-4 ">  
            <h2 className="m-0 w-full text-[32px] pt-6 text-center text-black">Share your feedback:</h2>
            
            <div className="w-full max-w-[417px] mt-6 min-h-[56px] mx-auto rounded-t-[4px] flex flex-col justify-center px-4 py-1 border-b border-[#49454f]">
            <label className="text-[12px]" htmlFor="cu-name">
              Name
            </label>
            <input
              id="cu-name"
              className="w-full, mt-2 focus:outline-none"
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
            </div>

            <div className="w-full max-w-[417px] mt-6 min-h-[56px] mx-auto rounded-t-[4px]">
              <div className = "flex flex-col justify-center px-4 py-1 border-b border-[#49454f]">
              <label className="text-[12px]" htmlFor="cu-email">
              Email Address
            </label>
            <input
              id="cu-email"
              className="w-full, mt-2 focus:outline-none"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => setEmailTouched(true)}
              required
            />
            </div>

            {emailTouched && !emailValid && (
            <p className="text-[#327894] mt-2 text-[14px]">
              Please write a valid email address
            </p>
          )}
            </div>

  

            <div className="w-full max-w-[417px] mt-6 min-h-[56px] mx-auto rounded-t-[4px] flex flex-col justify-center px-4 py-1 border-b border-[#49454f]">
            <label className="text-[12px]" htmlFor="cu-subject">
              Subject
            </label>
            <input
              id="cu-subject"
              className="w-full, mt-2 focus:outline-none"
              type="text"
              value={form.subject}
              onChange={(e) => handleChange("subject", e.target.value)}
            />
          </div>

          <div className="w-full max-w-[417px] mt-6 min-h-[56px] mx-auto rounded-t-[4px] flex flex-col justify-center px-4 py-1 border-b border-[#49454f]">
            <label className="text-[12px]" htmlFor="cu-message">
              Message
            </label>
            <textarea
              id="cu-message"
              className= "w-full resize-none overflow-y-auto max-h-[120px] mt-2 focus:outline-none"
              value={form.message}
              onChange={(e) => handleChange("message", e.target.value)}
              required
            />
          </div>
          
          <div className="w-full max-w-[417px] mt-6 mx-auto rounded-t-[4px] flex flex-col gap-2 justify-center px-4 py-1">
            <button type="submit" className="mx-auto box-border flex min-h-[40px] min-w-[150px] items-center justify-center rounded-full border border-[#cac4d0] bg-white 
            cursor-pointer transition-[background,border-color] duration-150 ease-in font-medium text-[14px] leading-[20px] tracking-[0.1px] text-[#49454f] 
            hover:bg-[#3185a0] hover:text-white">
              Submit
            </button>
             <div className="mt-2 min-h-[48px] w-full text-center">
              {submitted && (
              <p className="mt-2 text-center text-[12px] text-[#327894]">Thank you! We will get back to you shortly.</p>
            )}
            {error && (
            <p className="mt-2 text-center text-[12px] text-[#b3261e]">
              Something went wrong. Please try again.
            </p>
          )}

             </div>
          
          </div>
        </form> 
      </div>
      </section>
    </main>
  );
}
