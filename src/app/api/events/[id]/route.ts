import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueSlug, slugify } from "@/lib/slug";
import { safeJsonParse } from "@/lib/types";
import { ticketCategoryInputSchema } from "@/lib/validators";

async function getOwnedEvent(eventId: string, orgId: string) {
  return prisma.event.findFirst({
    where: { id: eventId, organizationId: orgId },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { registrations: true } },
        },
      },
      _count: { select: { registrations: true } },
    },
  });
}

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const event = await getOwnedEvent(context.params.id, org.id);
  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  return NextResponse.json({
    event: {
      ...event,
      galleryImages: safeJsonParse<string[]>(event.galleryImages, []),
      landingPageConfig: safeJsonParse(event.landingPageConfig, null),
      formSchema: safeJsonParse(event.formSchema, []),
    },
  });
}

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await getOwnedEvent(context.params.id, org.id);
  if (!existing) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  try {
    const body = await req.json();

    // Prevent un-takedown by org if platform admin took down the event
    if (
      existing.status === "TAKEN_DOWN" &&
      body.status &&
      body.status !== "TAKEN_DOWN"
    ) {
      return NextResponse.json(
        {
          error:
            "This event was taken down by a platform administrator and cannot be republished.",
        },
        { status: 403 }
      );
    }

    const updateData: Record<string, unknown> = {};

    if (typeof body.title === "string" && body.title.trim().length >= 3) {
      updateData.title = body.title.trim();
    }
    if (typeof body.slug === "string" && body.slug.trim()) {
      const clean = slugify(body.slug);
      if (clean) {
        updateData.slug = await generateUniqueSlug(clean, existing.id);
      }
    }
    if (typeof body.description === "string") updateData.description = body.description.trim();
    if (typeof body.category === "string") updateData.category = body.category.trim();
    if (typeof body.date === "string" && body.date) updateData.date = new Date(body.date);
    if (typeof body.startTime === "string") updateData.startTime = body.startTime;
    if (typeof body.endTime === "string") updateData.endTime = body.endTime;
    if (["OFFLINE", "ONLINE", "HYBRID"].includes(body.mode)) updateData.mode = body.mode;
    if (typeof body.venue === "string") updateData.venue = body.venue.trim();
    if (body.meetingLink !== undefined) updateData.meetingLink = body.meetingLink || null;
    if (typeof body.organizerName === "string") updateData.organizerName = body.organizerName.trim();
    if (typeof body.contactEmail === "string") updateData.contactEmail = body.contactEmail.trim();
    if (typeof body.contactPhone === "string") updateData.contactPhone = body.contactPhone.trim();
    if (body.bannerUrl !== undefined) updateData.bannerUrl = body.bannerUrl || null;
    if (body.logoUrl !== undefined) updateData.logoUrl = body.logoUrl || null;
    if (Array.isArray(body.galleryImages)) {
      updateData.galleryImages = JSON.stringify(body.galleryImages);
    }
    if (body.promoVideoUrl !== undefined) updateData.promoVideoUrl = body.promoVideoUrl || null;

    if (["DRAFT", "PUBLISHED", "CANCELLED"].includes(body.status)) {
      updateData.status = body.status;
    }
    if (typeof body.registrationsClosed === "boolean") {
      updateData.registrationsClosed = body.registrationsClosed;
    }
    if (body.maxCapacity !== undefined) {
      const cap = Number(body.maxCapacity);
      if (Number.isInteger(cap) && cap >= 1) {
        updateData.maxCapacity = cap;
      }
    }
    if (body.regStartDate !== undefined) {
      updateData.regStartDate = body.regStartDate ? new Date(body.regStartDate) : null;
    }
    if (body.regEndDate !== undefined) {
      updateData.regEndDate = body.regEndDate ? new Date(body.regEndDate) : null;
    }
    if (body.landingPageConfig && typeof body.landingPageConfig === "object") {
      updateData.landingPageConfig = JSON.stringify(body.landingPageConfig);
    }
    if (Array.isArray(body.formSchema)) {
      updateData.formSchema = JSON.stringify(body.formSchema);
    }

    // Ticket categories sync if provided
    if (Array.isArray(body.ticketCategories)) {
      const validatedCats = [];
      for (const item of body.ticketCategories) {
        const parsed = ticketCategoryInputSchema.safeParse(item);
        if (!parsed.success) {
          return NextResponse.json(
            { error: "Invalid ticket category configuration." },
            { status: 400 }
          );
        }
        validatedCats.push(parsed.data);
      }

      if (validatedCats.length === 0) {
        return NextResponse.json(
          { error: "An event must have at least one ticket category." },
          { status: 400 }
        );
      }

      const incomingIds = new Set(
        validatedCats.map((c) => c.id).filter((id): id is string => Boolean(id))
      );

      for (const oldCat of existing.ticketCategories) {
        if (!incomingIds.has(oldCat.id)) {
          if (oldCat._count.registrations > 0) {
            return NextResponse.json(
              {
                error: `Cannot delete ticket category "${oldCat.name}" because it already has ${oldCat._count.registrations} registration(s). You can deactivate it instead.`,
              },
              { status: 400 }
            );
          }
          await prisma.ticketCategory.delete({ where: { id: oldCat.id } });
        }
      }

      for (let i = 0; i < validatedCats.length; i++) {
        const cat = validatedCats[i];
        if (cat.id && existing.ticketCategories.some((c) => c.id === cat.id)) {
          const currentCount =
            existing.ticketCategories.find((c) => c.id === cat.id)?._count.registrations ?? 0;
          if (cat.capacity < currentCount) {
            return NextResponse.json(
              {
                error: `Capacity for "${cat.name}" cannot be lower than existing registrations (${currentCount}).`,
              },
              { status: 400 }
            );
          }
          await prisma.ticketCategory.update({
            where: { id: cat.id },
            data: {
              name: cat.name,
              description: cat.description || null,
              capacity: cat.capacity,
              sortOrder: i,
              isActive: cat.isActive,
            },
          });
        } else {
          await prisma.ticketCategory.create({
            data: {
              eventId: existing.id,
              name: cat.name,
              description: cat.description || null,
              capacity: cat.capacity,
              sortOrder: i,
              isActive: cat.isActive,
            },
          });
        }
      }
    }

    const updated = await prisma.event.update({
      where: { id: existing.id },
      data: updateData,
      include: {
        ticketCategories: {
          orderBy: { sortOrder: "asc" },
          include: { _count: { select: { registrations: true } } },
        },
        _count: { select: { registrations: true } },
      },
    });

    return NextResponse.json({
      event: {
        ...updated,
        galleryImages: safeJsonParse<string[]>(updated.galleryImages, []),
        landingPageConfig: safeJsonParse(updated.landingPageConfig, null),
        formSchema: safeJsonParse(updated.formSchema, []),
      },
    });
  } catch (err) {
    console.error("Update event error:", err);
    return NextResponse.json({ error: "Failed to update event." }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: { id: string } }
) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const existing = await prisma.event.findFirst({
    where: { id: context.params.id, organizationId: org.id },
    select: { id: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  await prisma.event.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
