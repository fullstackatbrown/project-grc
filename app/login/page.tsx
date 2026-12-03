"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { loginPageContent } from "./data";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.get("email"),
          password: formData.get("password"),
        }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error ?? "Unable to sign in.");
        return;
      }

      router.replace("/dashboard/overview");
      router.refresh();
    } catch {
      setError("Unable to reach the sign-in service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-grc-bg px-4 py-12">
      <section className="w-full max-w-md rounded-xl border border-grc-border bg-white p-8 shadow-sm">
        <div className="mb-8 flex justify-center">
          <div className="rounded-xl bg-gradient-to-br from-grc-navy via-grc-navy-dark to-grc-teal-dark px-5 py-3 shadow-sm">
            <Image
              src="/brand/grc-dashboard-logo.png"
              alt={loginPageContent.logoAlt}
              width={180}
              height={72}
              priority
              className="h-18 w-auto"
            />
          </div>
        </div>
        <h1 className="mb-2 text-2xl font-bold text-grc-navy">{loginPageContent.title}</h1>
        <p className="mb-7 text-sm text-grc-muted">{loginPageContent.description}</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-1.5 block font-semibold text-grc-text">{loginPageContent.emailLabel}</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
              className="w-full rounded-md border border-grc-border px-3 py-2.5 outline-none focus:border-grc-teal"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block font-semibold text-grc-text">{loginPageContent.passwordLabel}</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="w-full rounded-md border border-grc-border px-3 py-2.5 outline-none focus:border-grc-teal"
            />
          </div>
          {error && <p role="alert" className="text-sm text-grc-red">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-grc-navy px-4 py-3 font-semibold text-white transition-colors hover:bg-grc-teal disabled:cursor-wait disabled:opacity-60"
          >
            {submitting ? loginPageContent.signingIn : loginPageContent.submit}
          </button>
        </form>
      </section>
    </main>
  );
}
