import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  verifyPassword,
  createSessionToken,
  COOKIE_NAME,
  SESSION_DURATION,
} from "../../../../lib/auth";

export async function POST(request: Request) {
    const { password } = await request.json();
    if (!verifyPassword(password)) {
        return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }

    const token = createSessionToken();
    const cookie = await cookies();

    cookie.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
    })

    return NextResponse.json({ success: true });

}

