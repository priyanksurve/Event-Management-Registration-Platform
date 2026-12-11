import { notFound, redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createDefaultFormSchema,
  createDefaultLandingConfig,
  safeJsonParse,
  type FormField,
  type LandingPageConfig,
} from "@/lib/types";
import { LandingPageBuilder } from "@/components/builder/LandingPageBuilder";

export const dynamic = "force-dynamic";

export default async function EventBuilderPage({
  params,
}: {
  params: { id: string };
}) {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: org.id },
    include: {
      organization: { select: { name: true, logoUrl: true, description: true } },
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      _count: { select: { registrations: true } },
    },
  });

  if (!event) notFound();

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

  const totalRemaining = Math.max(0, event.maxCapacity - event._count.registrations);

  return (
    <LandingPageBuilder
      eventId={event.id}
      initialEvent={{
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
        totalRegistered: event._count.registrations,
        totalRemaining,
        registrationState: "OPEN",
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
          remaining: Math.max(0, c.capacity - c._count.registrations),
        })),
      }}
    />
  );
}
