import { NextResponse } from "next/server";
import { DASHBOARD_SESSION_COOKIE } from "@/app/lib/auth/supabase";

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(DASHBOARD_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
