import { createHash } from "node:crypto";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim();
  if (contentType !== "application/json") {
    return Response.json({ error: "Expected JSON" }, { status: 415 });
  }

  const body: unknown = await request.json().catch(() => null);
  const email =
    body && typeof body === "object" && "email" in body && typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const apiKey = process.env.MAILCHIMP_API_KEY?.trim();
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID?.trim();
  if (!apiKey || !audienceId) {
    console.error("Newsletter signup: Mailchimp configuration is missing.");
    return Response.json({ error: "Signup is unavailable" }, { status: 503 });
  }

  const subscriber = createHash("md5").update(email).digest("hex");
  const url = `https://api.mailchimp.com/3.0/lists/${encodeURIComponent(audienceId)}/members/${subscriber}`;

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      // New contacts confirm by email. Existing contacts keep their current opt-in status.
      body: JSON.stringify({ email_address: email, status_if_new: "pending" }),
      signal: AbortSignal.timeout(8_000),
      redirect: "error",
    });

    if (response.ok) {
      return Response.json({ success: true });
    }
    console.error("Newsletter signup: Mailchimp returned HTTP", response.status);
  } catch {
    console.error("Newsletter signup: could not reach Mailchimp.");
  }

  return Response.json({ error: "Signup is unavailable" }, { status: 502 });
}
