import { NextResponse } from "next/server";
import { createAuthClient, DASHBOARD_SESSION_COOKIE } from "@/app/lib/auth/supabase";

export async function POST(request: Request) {
  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  if (
    typeof credentials !== "object" ||
    credentials === null ||
    !("email" in credentials) ||
    !("password" in credentials) ||
    typeof credentials.email !== "string" ||
    typeof credentials.password !== "string" ||
    !credentials.email.trim() ||
    !credentials.password
  ) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  const { data, error } = await createAuthClient().auth.signInWithPassword({
    email: credentials.email.trim(),
    password: credentials.password,
  });
  if (error || !data.session) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(DASHBOARD_SESSION_COOKIE, data.session.access_token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: data.session.expires_in,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
