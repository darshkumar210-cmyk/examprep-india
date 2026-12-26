import { NextResponse } from "next/server";
import { addContactSubmission } from "@/lib/queries";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimit(`contact:${clientKey(request)}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  let body: { name?: unknown; email?: unknown; message?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (message.length < 10 || message.length > 3000) {
    return NextResponse.json({ error: "Message must be between 10 and 3,000 characters." }, { status: 400 });
  }

  try {
    addContactSubmission(name, email, message);
    return NextResponse.json(
      { success: true, message: "Thanks for writing to us. We will reply within two working days." },
      { status: 201 },
    );
  } catch (error) {
    console.error("Contact error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not send your message right now. Please try again." }, { status: 500 });
  }
}
