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
    <main className="cu-page">
      <PageHeader headerTitle="Contact Us" />

      <div className="cu-image-placeholder" aria-hidden="true" />

      <p className="cu-contact-email">
        Prefer email? Reach us directly at{" "}
        <a href="mailto:grcbrown@brown.edu">grcbrown@brown.edu</a>
      </p>

      <div className="cu-form-frame">
        <h2 className="cu-form-title">Share your feedback:</h2>

        <form onSubmit={handleSubmit} noValidate>
          <div className="cu-field cu-field-filled cu-field-name">
            <label className="cu-field-label" htmlFor="cu-name">
              Name
            </label>
            <input
              id="cu-name"
              className="cu-field-input"
              type="text"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              required
            />
          </div>

          <div className="cu-field cu-field-filled cu-field-email">
            <label className="cu-field-label" htmlFor="cu-email">
              Email Address
            </label>
            <input
              id="cu-email"
              className="cu-field-input"
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => setEmailTouched(true)}
              required
            />
          </div>
          {emailTouched && !emailValid && (
            <p className="cu-helper-text cu-helper-text--error show">
              Please write a valid email address
            </p>
          )}

          <div className="cu-field cu-field-filled cu-field-subject">
            <label className="cu-field-label" htmlFor="cu-subject">
              Subject
            </label>
            <input
              id="cu-subject"
              className="cu-field-input"
              type="text"
              value={form.subject}
              onChange={(e) => handleChange("subject", e.target.value)}
            />
          </div>

          <div className="cu-field-text">
            <label className="cu-field-label" htmlFor="cu-message">
              Text
            </label>
            <textarea
              id="cu-message"
              className="cu-field-textarea"
              value={form.message}
              onChange={(e) => handleChange("message", e.target.value)}
              required
            />
            <span className="cu-field-text-indicator" />
          </div>

          <div className="cu-submit-row">
            <button type="submit" className="cu-submit-btn">
              Submit
            </button>
          </div>
        </form>

        {submitted && (
          <p className="cu-confirm-text show">Thank you! We will get back to you shortly.</p>
        )}
        {error && (
        <p className="cu-helper-text cu-helper-text--error show">
          Something went wrong. Please try again.
        </p>
      )}
      </div>
    </main>
  );
}
