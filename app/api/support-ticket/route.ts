 import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_EMAIL = "wandiminewton1@gmail.com";
const LOCKED_NAME = "Newton Wandimi";

export async function POST(req: Request) {
  try {
    const { name, email, category, page, message } = await req.json();

    if (!message || typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Detailed description is required." },
        { status: 400 }
      );
    }

    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is missing in .env.local." },
        { status: 500 }
      );
    }

    const studentName =
      typeof name === "string" && name.trim() ? name.trim() : LOCKED_NAME;
    const studentEmail =
      typeof email === "string" && email.trim() ? email.trim() : ADMIN_EMAIL;
    const issueCategory =
      typeof category === "string" && category.trim()
        ? category.trim()
        : "Portal Bug / Maintenance";
    const cleanMessage = message.trim();

    const textBody = [
      "A student has submitted a support ticket on the CUST Portal.",
      "",
      `Student Name: ${studentName}`,
      `Student Email: ${studentEmail}`,
      `Issue Category: ${issueCategory}`,
      ...(typeof page === "string" && page ? [`Portal Route: ${page}`] : []),
      "",
      "Detailed Description:",
      cleanMessage,
    ].join("\n");

    const { error } = await resend.emails.send({
      from: "CUST Portal Support <onboarding@resend.dev>",
      to: [ADMIN_EMAIL],
      replyTo: studentEmail,
      subject: `🚨 [CUST Support Ticket] ${issueCategory}`,
      text: textBody,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to transmit support ticket." },
      { status: 500 }
    );
  }
}