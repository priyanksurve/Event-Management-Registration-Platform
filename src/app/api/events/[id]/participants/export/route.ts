import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeJsonParse, type FormField } from "@/lib/types";
import { escapeCsvCell } from "@/lib/utils";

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
    select: { id: true, slug: true, formSchema: true },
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
  if (categoryId) where.ticketCategoryId = categoryId;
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
    include: { ticketCategory: { select: { name: true } } },
  });

  const formFields = safeJsonParse<FormField[]>(event.formSchema, []);
  const headers = [
    "Registration ID",
    "Ticket Category",
    "Registered At",
    "Participant Name",
    "Participant Email",
    "Participant Phone",
    ...formFields.map((f) => f.label),
  ];

  const rows = registrations.map((r) => {
    const data = safeJsonParse<Record<string, unknown>>(r.formData, {});
    return [
      r.registrationCode,
      r.ticketCategory.name,
      new Date(r.createdAt).toISOString(),
      r.participantName,
      r.participantEmail,
      r.participantPhone || "",
      ...formFields.map((f) => data[f.id] ?? ""),
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-participants.csv"`,
    },
  });
}
