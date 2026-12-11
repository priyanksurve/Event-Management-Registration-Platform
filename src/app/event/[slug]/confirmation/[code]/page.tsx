import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { CheckCircle2, Mail, ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { TicketPassCard } from "@/components/ticket/TicketPassCard";

export const dynamic = "force-dynamic";

export default async function RegistrationConfirmationPage({
  params,
}: {
  params: { slug: string; code: string };
}) {
  const registration = await prisma.registration.findUnique({
    where: { registrationCode: params.code },
    include: {
      event: {
        select: {
          slug: true,
          title: true,
          date: true,
          startTime: true,
          endTime: true,
          mode: true,
          venue: true,
          organizerName: true,
        },
      },
      ticketCategory: { select: { name: true } },
    },
  });

  if (!registration || registration.event.slug !== params.slug) {
    notFound();
  }

  const qrPayload = JSON.stringify({
    code: registration.registrationCode,
    event: registration.event.title,
    attendee: registration.participantName,
    category: registration.ticketCategory.name,
  });

  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 300,
    margin: 2,
  });

  return (
    <div className="min-h-screen bg-aurora-light py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="text-center space-y-2 print:hidden">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mx-auto">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            You&apos;re Registered!
          </h1>
          <p className="text-sm text-slate-600">
            Save your Registration ID{" "}
            <span className="font-mono font-bold text-indigo-700">
              {registration.registrationCode}
            </span>{" "}
            or download your QR ticket pass below.
          </p>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs text-slate-600">
            <Mail className="h-3.5 w-3.5 text-indigo-600" />
            {registration.emailStatus === "SENT" ? (
              <span>Confirmation email sent to {registration.participantEmail}</span>
            ) : registration.emailStatus === "ETHEREAL" && registration.emailPreviewUrl ? (
              <a
                href={registration.emailPreviewUrl}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 underline font-medium"
              >
                View Ethereal Sandbox Email Preview
              </a>
            ) : (
              <span>
                Confirmation logged for {registration.participantEmail} (configure SMTP in{" "}
                <code className="font-mono">.env</code> to send live emails)
              </span>
            )}
          </div>
        </div>

        <TicketPassCard
          registrationCode={registration.registrationCode}
          participantName={registration.participantName}
          participantEmail={registration.participantEmail}
          ticketCategory={registration.ticketCategory.name}
          eventTitle={registration.event.title}
          eventDate={formatDate(registration.event.date)}
          eventTime={`${registration.event.startTime} – ${registration.event.endTime}`}
          venue={
            registration.event.mode === "ONLINE"
              ? "Online Event"
              : registration.event.venue
          }
          organizerName={registration.event.organizerName}
          qrDataUrl={qrDataUrl}
        />

        <div className="text-center print:hidden">
          <Link
            href={`/event/${registration.event.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Event Page
          </Link>
        </div>
      </div>
    </div>
  );
}
