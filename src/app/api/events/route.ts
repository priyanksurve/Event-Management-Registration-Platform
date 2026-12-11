import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { eventCreateSchema } from "@/lib/validators";
import { generateUniqueSlug, slugify } from "@/lib/slug";
import { createDefaultFormSchema, createDefaultLandingConfig } from "@/lib/types";

export async function GET() {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { registrations: true } },
      ticketCategories: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = eventCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const requestedSlug = data.slug ? slugify(data.slug) : data.title;
    const slug = await generateUniqueSlug(requestedSlug);

    const landingConfig = createDefaultLandingConfig({
      title: data.title,
      description: data.description,
      venue: data.venue,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
    });

    const formSchema = createDefaultFormSchema();

    const categories =
      data.ticketCategories && data.ticketCategories.length > 0
        ? data.ticketCategories
        : [
            {
              name: "General Admission",
              description: "Free standard entry pass",
              capacity: data.maxCapacity,
              isActive: true,
            },
          ];

    const event = await prisma.event.create({
      data: {
        organizationId: org.id,
        slug,
        title: data.title,
        description: data.description,
        category: data.category,
        date: new Date(data.date),
        startTime: data.startTime,
        endTime: data.endTime,
        mode: data.mode,
        venue: data.venue,
        meetingLink: data.meetingLink || null,
        organizerName: data.organizerName,
        contactEmail: data.contactEmail,
        contactPhone: data.contactPhone,
        bannerUrl: data.bannerUrl || null,
        logoUrl: data.logoUrl || null,
        galleryImages: JSON.stringify(data.galleryImages || []),
        promoVideoUrl: data.promoVideoUrl || null,
        maxCapacity: data.maxCapacity,
        regStartDate: data.regStartDate ? new Date(data.regStartDate) : null,
        regEndDate: data.regEndDate ? new Date(data.regEndDate) : null,
        landingPageConfig: JSON.stringify(landingConfig),
        formSchema: JSON.stringify(formSchema),
        status: "DRAFT",
        ticketCategories: {
          create: categories.map((cat, idx) => ({
            name: cat.name,
            description: cat.description || null,
            capacity: cat.capacity,
            sortOrder: idx,
            isActive: cat.isActive ?? true,
          })),
        },
      },
      include: {
        ticketCategories: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ event }, { status: 201 });
  } catch (err) {
    console.error("Create event error:", err);
    return NextResponse.json({ error: "Failed to create event." }, { status: 500 });
  }
}
