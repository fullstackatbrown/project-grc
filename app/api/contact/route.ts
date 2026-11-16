import { NextResponse } from "next/server";
import { cosmic } from "@/app/lib/cosmic";

export async function POST(request: Request) {
  const { name, email, subject, message } = await request.json();

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    await cosmic.objects.insertOne({
      type: "contact-submissions",
      title: name,
      status: "draft",
      metadata: { email, subject: subject ?? "", message },
    });
    return NextResponse.json({ success: true });
  } catch (err) {
  console.error(err);
  return NextResponse.json({ error: "Could not save submission" }, { status: 500 });
  }
}