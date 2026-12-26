import { NextResponse } from "next/server";
import { addNewsletterSubscriber } from "@/lib/queries";
import { isValidEmail, normalizeEmail } from "@/lib/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limit = rateLimit(`newsletter:${clientKey(request)}`, 10, 10 * 60 * 1000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  let body: { email?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    const result = addNewsletterSubscriber(email);
    return NextResponse.json(
      {
        success: true,
        already: result.already,
        message: result.already
          ? "You are already on the list. Thanks for staying with us."
          : "You are subscribed. Look out for the next study digest.",
      },
      { status: result.already ? 200 : 201 },
    );
  } catch (error) {
    console.error("Newsletter error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not subscribe right now. Please try again." }, { status: 500 });
  }
}
