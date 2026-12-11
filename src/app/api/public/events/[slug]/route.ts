import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, type FormField, type LandingPageConfig } from "@/lib/types";

export async function GET(
  _req: Request,
  context: { params: { slug: string } }
) {
  const event = await prisma.event.findUnique({
    where: { slug: context.params.slug },
    include: {
      organization: {
        select: { id: true, name: true, logoUrl: true, description: true, isActive: true },
      },
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { registrations: true } },
        },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event || !event.organization.isActive || event.status !== "PUBLISHED") {
    return NextResponse.json({ error: "Event not found or unavailable." }, { status: 404 });
  }

  const totalRegistered = event._count.registrations;
  const totalRemaining = Math.max(0, event.maxCapacity - totalRegistered);

  const now = new Date();
  const notStarted = event.regStartDate ? now < new Date(event.regStartDate) : false;
  const ended = event.regEndDate ? now > new Date(event.regEndDate) : false;

  const ticketCategories = event.ticketCategories
    .filter((c) => c.isActive)
    .map((c) => {
      const catRemaining = Math.max(0, c.capacity - c._count.registrations);
      return {
        id: c.id,
        name: c.name,
        description: c.description,
        capacity: c.capacity,
        registeredCount: c._count.registrations,
        remaining: Math.min(catRemaining, totalRemaining),
        isActive: c.isActive,
      };
    });

  return NextResponse.json({
    event: {
      id: event.id,
      slug: event.slug,
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      mode: event.mode,
      venue: event.venue,
      meetingLink: event.meetingLink,
      organizerName: event.organizerName,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
      bannerUrl: event.bannerUrl,
      logoUrl: event.logoUrl,
      galleryImages: safeJsonParse<string[]>(event.galleryImages, []),
      promoVideoUrl: event.promoVideoUrl,
      maxCapacity: event.maxCapacity,
      totalRegistered,
      totalRemaining,
      registrationsClosed: event.registrationsClosed,
      regStartDate: event.regStartDate,
      regEndDate: event.regEndDate,
      registrationState: event.registrationsClosed
        ? "CLOSED"
        : notStarted
          ? "NOT_STARTED"
          : ended
            ? "ENDED"
            : totalRemaining <= 0
              ? "SOLD_OUT"
              : "OPEN",
      organization: event.organization,
      landingPageConfig: safeJsonParse<LandingPageConfig | null>(event.landingPageConfig, null),
      formSchema: safeJsonParse<FormField[]>(event.formSchema, []),
      ticketCategories,
    },
  });
}
