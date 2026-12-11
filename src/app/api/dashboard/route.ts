import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { date: "asc" },
    include: {
      _count: {
        select: { registrations: true },
      },
      ticketCategories: {
        select: { id: true, name: true, capacity: true },
      },
    },
  });

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const totalEvents = events.length;
  const activeEvents = events.filter(
    (e) => e.status === "PUBLISHED" && !e.registrationsClosed
  ).length;
  const totalRegistrations = events.reduce((acc, e) => acc + e._count.registrations, 0);

  const upcomingEvents = events.filter(
    (e) => new Date(e.date) >= now && e.status !== "CANCELLED"
  );
  const pastEvents = events
    .filter((e) => new Date(e.date) < now || e.status === "CANCELLED")
    .reverse();

  const recentRegistrations = await prisma.registration.findMany({
    where: {
      event: { organizationId: org.id },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      event: { select: { id: true, title: true, slug: true } },
      ticketCategory: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({
    organization: org,
    stats: {
      totalEvents,
      activeEvents,
      totalRegistrations,
    },
    upcomingEvents,
    pastEvents,
    recentRegistrations,
  });
}
