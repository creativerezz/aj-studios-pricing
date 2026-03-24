import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { env } from "@/lib/env";

const resend = new Resend(env.RESEND_API_KEY);

const bodySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  weddingDate: z.string().min(1),
  guestCount: z.enum(["under-100", "100-200", "200-350", "350-plus"]),
  venue: z.string().min(2),
  message: z.string().optional(),
  packageSummary: z.string(),
  estimateLow: z.number(),
  estimateHigh: z.number(),
});

const GUEST_LABELS: Record<string, string> = {
  "under-100": "Under 100",
  "100-200": "100 – 200",
  "200-350": "200 – 350",
  "350-plus": "350+",
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bodySchema.parse(body);

    const weddingDate = new Date(data.weddingDate).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    // ── Email to studio ──────────────────────────────────────────────────
    await resend.emails.send({
      from: "AJ Studios Inquiry <onboarding@resend.dev>",
      to: env.INQUIRY_TO_EMAIL,
      replyTo: data.email,
      subject: `New Inquiry — ${data.name} · ${weddingDate}`,
      html: studioEmail({ ...data, weddingDate }),
    });

    // ── Confirmation to couple ───────────────────────────────────────────
    await resend.emails.send({
      from: "AJ Studios <onboarding@resend.dev>",
      to: data.email,
      subject: "We received your inquiry — AJ Studios",
      html: confirmationEmail({ ...data, weddingDate }),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data", issues: err.issues }, { status: 400 });
    }
    console.error("Inquiry error:", err);
    return NextResponse.json({ error: "Failed to send inquiry" }, { status: 500 });
  }
}

// ── Email templates ────────────────────────────────────────────────────────

function studioEmail(data: {
  name: string;
  email: string;
  phone?: string;
  weddingDate: string;
  guestCount: string;
  venue: string;
  message?: string;
  packageSummary: string;
  estimateLow: number;
  estimateHigh: number;
}) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0a0a; color: #eeeae3; margin: 0; padding: 0;">
  <div style="max-width: 560px; margin: 0 auto; padding: 40px 24px;">

    <div style="border-bottom: 1px solid #222; padding-bottom: 20px; margin-bottom: 28px;">
      <p style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #b8973a; margin: 0 0 8px;">AJ Studios Inc.</p>
      <h1 style="font-size: 24px; font-weight: 400; margin: 0; color: #eeeae3;">New Wedding Inquiry</h1>
    </div>

    <table style="width: 100%; border-collapse: collapse; margin-bottom: 28px;">
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px; width: 140px;">Couple</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;">${data.name}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px;">Email</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;"><a href="mailto:${data.email}" style="color: #b8973a;">${data.email}</a></td>
      </tr>
      ${data.phone ? `
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px;">Phone</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;">${data.phone}</td>
      </tr>` : ""}
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px;">Wedding Date</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;">${data.weddingDate}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px;">Guest Count</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;">${GUEST_LABELS[data.guestCount]}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; color: #888; font-size: 12px;">Venue / City</td>
        <td style="padding: 10px 0; border-bottom: 1px solid #1e1e1e; font-size: 14px;">${data.venue}</td>
      </tr>
    </table>

    <div style="background: #161616; border: 1px solid #222; border-radius: 10px; padding: 18px 20px; margin-bottom: 24px;">
      <p style="font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #b8973a; margin: 0 0 8px;">Package Selected</p>
      <p style="font-size: 13px; color: #eeeae3; margin: 0 0 6px;">${data.packageSummary}</p>
      <p style="font-size: 16px; color: #b8973a; margin: 0; font-weight: 500;">$${data.estimateLow.toLocaleString()} – $${data.estimateHigh.toLocaleString()}</p>
    </div>

    ${data.message ? `
    <div style="margin-bottom: 28px;">
      <p style="font-size: 11px; letter-spacing: 1px; text-transform: uppercase; color: #888; margin: 0 0 8px;">Message</p>
      <p style="font-size: 14px; color: #ccc; line-height: 1.6; margin: 0; background: #111; border-left: 2px solid #b8973a; padding: 12px 16px; border-radius: 0 6px 6px 0;">${data.message}</p>
    </div>` : ""}

    <a href="mailto:${data.email}?subject=Re: Your AJ Studios Inquiry"
       style="display: inline-block; background: #b8973a; color: #0a0a0a; text-decoration: none; padding: 12px 28px; border-radius: 50px; font-size: 12px; font-weight: 500; letter-spacing: 1.5px; text-transform: uppercase;">
      Reply to ${data.name.split(" ")[0]}
    </a>

    <p style="font-size: 11px; color: #555; margin-top: 32px;">Sent from ajstudios.net pricing calculator</p>
  </div>
</body>
</html>`;
}

function confirmationEmail(data: {
  name: string;
  weddingDate: string;
  packageSummary: string;
  estimateLow: number;
  estimateHigh: number;
}) {
  const firstName = data.name.split(/[&,]/)[0].trim();
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0a0a; color: #eeeae3; margin: 0; padding: 0;">
  <div style="max-width: 560px; margin: 0 auto; padding: 40px 24px;">

    <div style="border-bottom: 1px solid #222; padding-bottom: 20px; margin-bottom: 28px;">
      <p style="font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #b8973a; margin: 0 0 8px;">AJ Studios Inc. · Est. 1996</p>
      <h1 style="font-size: 24px; font-weight: 400; margin: 0; color: #eeeae3;">We've received your inquiry</h1>
    </div>

    <p style="font-size: 15px; line-height: 1.7; color: #ccc; margin: 0 0 20px;">
      Hi ${firstName}, thank you for reaching out. We'll review your package selections and be in touch within 30 minutes during business hours.
    </p>

    <div style="background: #161616; border: 1px solid #222; border-radius: 10px; padding: 18px 20px; margin-bottom: 28px;">
      <p style="font-size: 10px; letter-spacing: 2px; text-transform: uppercase; color: #b8973a; margin: 0 0 8px;">Your Selected Package</p>
      <p style="font-size: 13px; color: #eeeae3; margin: 0 0 6px;">${data.packageSummary}</p>
      <p style="font-size: 13px; color: #888; margin: 0 0 4px;">Wedding Date: ${data.weddingDate}</p>
      <p style="font-size: 16px; color: #b8973a; margin: 8px 0 0; font-weight: 500;">Est. $${data.estimateLow.toLocaleString()} – $${data.estimateHigh.toLocaleString()}</p>
    </div>

    <p style="font-size: 13px; color: #888; line-height: 1.6;">
      30 years · 850+ South Asian weddings · Southern California
    </p>

    <div style="border-top: 1px solid #1e1e1e; margin-top: 32px; padding-top: 20px;">
      <p style="font-size: 11px; color: #555; margin: 0;">AJ Studios Inc. · Artesia, CA · ajstudios.net</p>
    </div>
  </div>
</body>
</html>`;
}
