import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/types";

export async function GET(
  req: Request,
  context: { params: { id: string } }
) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const event = await prisma.event.findFirst({
    where: { id: context.params.id, organizationId: org.id },
    select: {
      id: true,
      title: true,
      formSchema: true,
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true },
      },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") || "").trim();
  const categoryId = url.searchParams.get("categoryId") || "";
  const dateFrom = url.searchParams.get("dateFrom") || "";
  const dateTo = url.searchParams.get("dateTo") || "";

  const where: Record<string, unknown> = { eventId: event.id };

  if (categoryId) {
    where.ticketCategoryId = categoryId;
  }

  if (dateFrom || dateTo) {
    const createdAt: Record<string, Date> = {};
    if (dateFrom) createdAt.gte = new Date(dateFrom + "T00:00:00.000Z");
    if (dateTo) createdAt.lte = new Date(dateTo + "T23:59:59.999Z");
    where.createdAt = createdAt;
  }

  if (q) {
    where.OR = [
      { participantName: { contains: q } },
      { participantEmail: { contains: q } },
      { participantPhone: { contains: q } },
      { registrationCode: { contains: q } },
    ];
  }

  const registrations = await prisma.registration.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      ticketCategory: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({
    formSchema: safeJsonParse(event.formSchema, []),
    ticketCategories: event.ticketCategories,
    registrations: registrations.map((r) => ({
      ...r,
      formData: safeJsonParse<Record<string, unknown>>(r.formData, {}),
    })),
  });
}
