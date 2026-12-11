import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, type FormField } from "@/lib/types";
import { validateDynamicSubmission } from "@/lib/validators";
import { generateRegistrationCode } from "@/lib/slug";
import { sendConfirmationEmail } from "@/lib/mailer";
import { formatDate } from "@/lib/utils";

function extractParticipantInfo(
  schema: FormField[],
  formData: Record<string, unknown>
): { name: string; email: string; phone: string | null } {
  let name = "";
  let email = "";
  let phone: string | null = null;

  for (const field of schema) {
    const raw = formData[field.id];
    const val = typeof raw === "string" ? raw.trim() : "";
    if (!val) continue;

    const lower = field.label.toLowerCase();
    if (!email && (field.type === "email" || lower.includes("email"))) {
      email = val;
    } else if (!phone && (field.type === "phone" || lower.includes("phone") || lower.includes("mobile"))) {
      phone = val;
    } else if (!name && (lower.includes("name") || field.id === "field_full_name")) {
      name = val;
    }
  }

  if (!name) {
    const firstText = schema.find(
      (f) => f.type === "short_text" && typeof formData[f.id] === "string" && String(formData[f.id]).trim()
    );
    name = firstText ? String(formData[firstText.id]).trim() : "Participant";
  }

  return { name, email, phone };
}

export async function POST(
  req: Request,
  context: { params: { slug: string } }
) {
  try {
    const body = await req.json();
    const ticketCategoryId = String(body.ticketCategoryId || "");
    const formData = (body.formData && typeof body.formData === "object"
      ? body.formData
      : {}) as Record<string, unknown>;

    if (!ticketCategoryId) {
      return NextResponse.json(
        { error: "Please select a ticket category." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findUnique({
      where: { slug: context.params.slug },
      include: {
        organization: { select: { isActive: true, name: true } },
        ticketCategories: true,
      },
    });

    if (!event || !event.organization.isActive || event.status !== "PUBLISHED") {
      return NextResponse.json(
        { error: "This event is not accepting registrations." },
        { status: 404 }
      );
    }

    if (event.registrationsClosed) {
      return NextResponse.json(
        { error: "Registrations have been closed by the organizer." },
        { status: 400 }
      );
    }

    const now = new Date();
    if (event.regStartDate && now < new Date(event.regStartDate)) {
      return NextResponse.json(
        { error: "Registrations have not started yet." },
        { status: 400 }
      );
    }
    if (event.regEndDate && now > new Date(event.regEndDate)) {
      return NextResponse.json(
        { error: "The registration deadline has passed." },
        { status: 400 }
      );
    }

    const chosenCategory = event.ticketCategories.find(
      (c) => c.id === ticketCategoryId && c.isActive
    );
    if (!chosenCategory) {
      return NextResponse.json(
        { error: "Selected ticket category is unavailable." },
        { status: 400 }
      );
    }

    const formSchema = safeJsonParse<FormField[]>(event.formSchema, []);
    const fieldErrors = validateDynamicSubmission(formSchema, formData);
    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: "Please fix the highlighted form errors.", fieldErrors },
        { status: 400 }
      );
    }

    const participant = extractParticipantInfo(formSchema, formData);
    const registrationCode = generateRegistrationCode();

    // Atomic capacity check and creation inside transaction
    const created = await prisma.$transaction(async (tx) => {
      const totalCount = await tx.registration.count({
        where: { eventId: event.id },
      });
      if (totalCount >= event.maxCapacity) {
        throw new Error("EVENT_FULL");
      }

      const categoryCount = await tx.registration.count({
        where: { eventId: event.id, ticketCategoryId: chosenCategory.id },
      });
      if (categoryCount >= chosenCategory.capacity) {
        throw new Error("CATEGORY_FULL");
      }

      return tx.registration.create({
        data: {
          registrationCode,
          eventId: event.id,
          ticketCategoryId: chosenCategory.id,
          participantName: participant.name,
          participantEmail: participant.email || "no-email@provided.local",
          participantPhone: participant.phone,
          formData: JSON.stringify(formData),
          emailStatus: "LOGGED",
        },
        include: {
          ticketCategory: { select: { name: true } },
        },
      });
    });

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const confirmationUrl = `${appUrl}/event/${event.slug}/confirmation/${created.registrationCode}`;

    if (participant.email) {
      const mailResult = await sendConfirmationEmail({
        to: participant.email,
        participantName: participant.name,
        eventTitle: event.title,
        eventDate: formatDate(event.date),
        eventTime: `${event.startTime} - ${event.endTime}`,
        venue: event.mode === "ONLINE" ? "Online Event" : event.venue,
        ticketCategory: chosenCategory.name,
        registrationCode: created.registrationCode,
        confirmationUrl,
        organizerEmail: event.contactEmail,
      });

      await prisma.registration.update({
        where: { id: created.id },
        data: {
          emailStatus: mailResult.status,
          emailPreviewUrl: mailResult.previewUrl || null,
        },
      });
    }

    return NextResponse.json(
      {
        registration: {
          id: created.id,
          registrationCode: created.registrationCode,
          participantName: created.participantName,
          participantEmail: created.participantEmail,
          ticketCategory: created.ticketCategory.name,
        },
        confirmationPath: `/event/${event.slug}/confirmation/${created.registrationCode}`,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === "EVENT_FULL") {
        return NextResponse.json(
          { error: "Sorry, all seats for this event have been filled." },
          { status: 409 }
        );
      }
      if (err.message === "CATEGORY_FULL") {
        return NextResponse.json(
          { error: "Sorry, seats for the selected ticket category are sold out." },
          { status: 409 }
        );
      }
    }
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Failed to complete registration." },
      { status: 500 }
    );
  }
}
