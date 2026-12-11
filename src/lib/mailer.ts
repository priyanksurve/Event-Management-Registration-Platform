import nodemailer from "nodemailer";

export interface SendConfirmationEmailInput {
  to: string;
  participantName: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  ticketCategory: string;
  registrationCode: string;
  confirmationUrl: string;
  organizerEmail: string;
}

export interface EmailResult {
  status: "SENT" | "ETHEREAL" | "LOGGED" | "FAILED";
  previewUrl?: string;
}

export async function sendConfirmationEmail(
  input: SendConfirmationEmailInput
): Promise<EmailResult> {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #4f46e5; color: #ffffff; padding: 24px;">
        <h1 style="margin: 0; font-size: 20px;">Registration Confirmed!</h1>
        <p style="margin: 6px 0 0; opacity: 0.9;">${input.eventTitle}</p>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <p>Hi <strong>${input.participantName}</strong>,</p>
        <p>Your free registration is confirmed. Here are your pass details:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
          <tr><td style="padding: 8px 0; color: #64748b;">Registration ID</td><td style="padding: 8px 0; font-weight: bold;">${input.registrationCode}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Ticket Category</td><td style="padding: 8px 0; font-weight: bold;">${input.ticketCategory}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Date &amp; Time</td><td style="padding: 8px 0;">${input.eventDate} • ${input.eventTime}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Venue / Access</td><td style="padding: 8px 0;">${input.venue}</td></tr>
        </table>
        <a href="${input.confirmationUrl}" style="display: inline-block; background: #4f46e5; color: #ffffff; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 600;">View &amp; Download QR Pass</a>
        <p style="margin-top: 20px; font-size: 13px; color: #64748b;">Questions? Contact the organizer at ${input.organizerEmail}.</p>
      </div>
    </div>
  `;

  try {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || "EventForge <no-reply@eventforge.local>",
        to: input.to,
        subject: `Registration Confirmed: ${input.eventTitle} (${input.registrationCode})`,
        html,
      });

      return { status: "SENT" };
    }

    // Attempt Ethereal sandbox in dev if network is available; fall back cleanly to console log
    try {
      const testAccount = await nodemailer.createTestAccount();
      const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || "EventForge <no-reply@eventforge.local>",
        to: input.to,
        subject: `Registration Confirmed: ${input.eventTitle} (${input.registrationCode})`,
        html,
      });
      const previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
      return { status: "ETHEREAL", previewUrl };
    } catch {
      console.info(
        `[Mailer Fallback] Confirmation email logged for ${input.to} (${input.registrationCode}) -> ${input.confirmationUrl}`
      );
      return { status: "LOGGED" };
    }
  } catch (err) {
    console.error("Failed to send confirmation email:", err);
    return { status: "FAILED" };
  }
}
