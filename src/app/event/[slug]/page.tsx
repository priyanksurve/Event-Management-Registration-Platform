import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  createDefaultFormSchema,
  createDefaultLandingConfig,
  safeJsonParse,
  type FormField,
  type LandingPageConfig,
} from "@/lib/types";
import { PublicEventRenderer } from "@/components/builder/PublicEventRenderer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    select: { title: true, description: true, status: true },
  });

  if (!event || event.status !== "PUBLISHED") {
    return { title: "Event Not Found — EventForge" };
  }

  return {
    title: `${event.title} — EventForge`,
    description: event.description.slice(0, 160),
  };
}

export default async function PublicEventPage({
  params,
}: {
  params: { slug: string };
}) {
  const event = await prisma.event.findUnique({
    where: { slug: params.slug },
    include: {
      organization: {
        select: { name: true, logoUrl: true, description: true, isActive: true },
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
    notFound();
  }

  const totalRegistered = event._count.registrations;
  const totalRemaining = Math.max(0, event.maxCapacity - totalRegistered);

  const now = new Date();
  const notStarted = event.regStartDate ? now < new Date(event.regStartDate) : false;
  const ended = event.regEndDate ? now > new Date(event.regEndDate) : false;

  const registrationState = event.registrationsClosed
    ? "CLOSED"
    : notStarted
      ? "NOT_STARTED"
      : ended
        ? "ENDED"
        : totalRemaining <= 0
          ? "SOLD_OUT"
          : "OPEN";

  const landingPageConfig = safeJsonParse<LandingPageConfig>(
    event.landingPageConfig,
    createDefaultLandingConfig({
      title: event.title,
      description: event.description,
      venue: event.venue,
      contactEmail: event.contactEmail,
      contactPhone: event.contactPhone,
    })
  );

  const formSchema = safeJsonParse<FormField[]>(
    event.formSchema,
    createDefaultFormSchema()
  );

  return (
    <PublicEventRenderer
      event={{
        slug: event.slug,
        title: event.title,
        description: event.description,
        category: event.category,
        date: event.date.toISOString(),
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
        registrationState,
        organization: event.organization,
        landingPageConfig,
        formSchema,
        ticketCategories: event.ticketCategories.map((c) => ({
          id: c.id,
          name: c.name,
          description: c.description,
          capacity: c.capacity,
          sortOrder: c.sortOrder,
          isActive: c.isActive,
          registeredCount: c._count.registrations,
          remaining: Math.min(
            Math.max(0, c.capacity - c._count.registrations),
            totalRemaining
          ),
        })),
      }}
    />
  );
}
