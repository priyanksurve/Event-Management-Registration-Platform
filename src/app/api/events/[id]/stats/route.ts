import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const event = await prisma.event.findFirst({
    where: { id: context.params.id, organizationId: org.id },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      registrations: {
        orderBy: { createdAt: "asc" },
        select: { id: true, createdAt: true, ticketCategoryId: true },
      },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const totalRegistrations = event.registrations.length;
  const seatsRemaining = Math.max(0, event.maxCapacity - totalRegistrations);

  const byCategory = event.ticketCategories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    capacity: cat.capacity,
    registered: cat._count.registrations,
    remaining: Math.max(0, cat.capacity - cat._count.registrations),
    isActive: cat.isActive,
  }));

  // Build daily time series (last 14 days or covering existing range)
  const dayCounts = new Map<string, number>();
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    dayCounts.set(key, 0);
  }

  for (const reg of event.registrations) {
    const key = new Date(reg.createdAt).toISOString().slice(0, 10);
    if (dayCounts.has(key)) {
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    }
  }

  const timeSeries = Array.from(dayCounts.entries()).map(([date, count]) => ({
    date,
    label: new Date(date + "T00:00:00").toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
    count,
  }));

  return NextResponse.json({
    totalRegistrations,
    maxCapacity: event.maxCapacity,
    seatsRemaining,
    byCategory,
    timeSeries,
  });
}
