"use client";

import BrandButton from "../components/BrandButton";
import PageHeader from "../components/PageHeader";
import Section from "../components/Section";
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
      <PageHeader headerTitle="Contact us" />
      <Section className="grid grid-cols-1 items-stretch gap-12 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <div className="min-h-64 flex-1 bg-grc-placeholder" aria-hidden="true" />
          <p className="text-base text-grc-muted md:text-base">
            Prefer email? Reach us directly at{" "}
            <a
              className="font-bold text-grc-teal-dark underline underline-offset-4 hover:text-grc-navy"
              href="mailto:grcbrown@brown.edu"
            >
              grcbrown@brown.edu
            </a>
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-8 border border-grc-border bg-white px-6 py-10 sm:px-10"
        >
          <h3>Send us a message</h3>

          <Field id="contact-name" label="Name">
            <input
              id="contact-name"
              className={INPUT}
              type="text"
              autoComplete="name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
          </Field>

          <Field
            id="contact-email"
            label="Email address"
            error={emailTouched && !emailValid ? "Enter a valid email address." : undefined}
          >
            <input
              id="contact-email"
              className={INPUT}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={emailTouched && !emailValid}
              aria-describedby="contact-email-error"
              required
            />
          </Field>

          <Field id="contact-subject" label="Subject">
            <input
              id="contact-subject"
              className={INPUT}
              type="text"
              value={form.subject}
              onChange={(e) => handleChange("subject", e.target.value)}
            />
          </Field>

          <Field id="contact-message" label="Message">
            <textarea
              id="contact-message"
              className={`${INPUT} min-h-32 resize-y`}
              value={form.message}
              onChange={(e) => handleChange("message", e.target.value)}
              required
            />
          </Field>

          <div className="flex flex-col items-start gap-3">
            <BrandButton type="submit">Send message</BrandButton>
            <div role="status" className="min-h-6 text-sm">
              {submitted && <span className="text-grc-teal-ink">Message sent. We&apos;ll get back to you soon.</span>}
              {error && (
                <span className="text-grc-red">Your message didn&apos;t send. Check your connection and try again.</span>
              )}
            </div>
          </div>
        </form>
      </Section>
    </main>
  );
}

const INPUT =
  "w-full border-0 border-b border-grc-border bg-transparent px-0 py-2 text-base text-grc-text outline-none transition-colors focus:border-grc-navy focus-visible:border-b-2";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-bold text-grc-navy">
        {label}
      </label>
      {children}
      {error && (
        <span id={`${id}-error`} className="text-sm text-grc-red">
          {error}
        </span>
      )}
    </div>
  );
}
