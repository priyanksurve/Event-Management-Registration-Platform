import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [organizations, events, totalRegistrations] = await Promise.all([
    prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { events: true } },
      },
    }),
    prisma.event.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        date: true,
        status: true,
        takedownReason: true,
        maxCapacity: true,
        organization: { select: { id: true, name: true, email: true, isActive: true } },
        _count: { select: { registrations: true } },
      },
    }),
    prisma.registration.count(),
  ]);

  return NextResponse.json({
    admin,
    stats: {
      totalOrganizations: organizations.length,
      activeOrganizations: organizations.filter((o) => o.isActive).length,
      totalEvents: events.length,
      publishedEvents: events.filter((e) => e.status === "PUBLISHED").length,
      totalRegistrations,
    },
    organizations,
    events,
  });
}
