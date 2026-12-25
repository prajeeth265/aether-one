import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(150, "Email is too long."),
  interest: z.enum([
    "private-allocation",
    "acoustic-demo",
    "press-media",
    "partnership",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a brief message (at least 10 characters).")
    .max(1500, "Message must be 1500 characters or fewer."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          ok: false,
          error: "Please check the highlighted fields.",
          fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, interest, message } = parsed.data;
    const referenceId = `A1-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const receivedAt = new Date().toISOString();

    // Optional production email delivery via Resend if configured
    const resendKey = process.env.RESEND_API_KEY;
    const notifyTo = process.env.CONTACT_NOTIFY_EMAIL;
    let delivery: "logged" | "emailed" = "logged";

    if (resendKey && notifyTo) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "AETHER ONE <onboarding@resend.dev>",
          to: [notifyTo],
          reply_to: email,
          subject: `[AETHER ONE ${referenceId}] ${interest} — ${name}`,
          text: `Reference: ${referenceId}\nReceived: ${receivedAt}\nName: ${name}\nEmail: ${email}\nInterest: ${interest}\n\n${message}`,
        }),
      });
      if (res.ok) {
        delivery = "emailed";
      }
    }

    console.info("[AETHER_CONTACT]", {
      referenceId,
      receivedAt,
      name,
      interest,
      delivery,
    });

    return NextResponse.json(
      {
        ok: true,
        referenceId,
        receivedAt,
        delivery,
        message:
          delivery === "emailed"
            ? "Your inquiry has been received and forwarded to our studio team."
            : "Your inquiry has been validated and logged in our studio queue.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to process your request right now. Please try again.",
      },
      { status: 500 }
    );
  }
}
