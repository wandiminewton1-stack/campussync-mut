 import { NextResponse } from "next/server";
import { Resend } from "resend";

const ADMIN_EMAIL = "wandiminewton1@gmail.com";
const LOCKED_NAME = "Newton Wandimi";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const body = await req.json();

    // Keep your existing validation and resend.emails.send(...) call here,
    // routing to ADMIN_EMAIL and using LOCKED_NAME.
    void resend;
    void body;
    void ADMIN_EMAIL;
    void LOCKED_NAME;

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to send support ticket.",
      },
      { status: 500 }
    );
  }
}