import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ExternalLink,
  Layers,
  Users,
  ArrowRight,
} from "lucide-react";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatDateTime } from "@/lib/utils";
import { AnimatedNumber, Reveal } from "@/components/ui/Motion";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  const events = await prisma.event.findMany({
    where: { organizationId: org.id },
    orderBy: { date: "asc" },
    include: {
      _count: { select: { registrations: true } },
    },
  });

  const recentRegistrations = await prisma.registration.findMany({
    where: { event: { organizationId: org.id } },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: {
      event: { select: { id: true, title: true } },
      ticketCategory: { select: { name: true } },
    },
  });

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const totalEvents = events.length;
  const activeEvents = events.filter(
    (e) => e.status === "PUBLISHED" && !e.registrationsClosed
  ).length;
  const totalRegistrations = events.reduce(
    (sum, e) => sum + e._count.registrations,
    0
  );

  const upcomingEvents = events.filter(
    (e) => new Date(e.date) >= now && e.status !== "CANCELLED"
  );
  const pastEvents = events
    .filter((e) => new Date(e.date) < now || e.status === "CANCELLED")
    .reverse();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {org.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Overview of your events, public landing pages, and incoming registrations.
          </p>
        </div>
        <Link
          href="/dashboard/events/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <CalendarPlus className="h-4 w-4" />
          Create New Event
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Reveal delay={0}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Events</span>
              <Layers className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              <AnimatedNumber value={totalEvents} />
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Active Published</span>
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              <AnimatedNumber value={activeEvents} />
            </p>
          </div>
        </Reveal>

        <Reveal delay={160}>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Total Registrations</span>
              <Users className="h-5 w-5 text-cyan-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              <AnimatedNumber value={totalRegistrations} />
            </p>
          </div>
        </Reveal>
      </div>

      {/* Upcoming & Past Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Upcoming Events</h2>
              <span className="text-xs font-semibold text-slate-500">
                {upcomingEvents.length}
              </span>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
                <Calendar className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-700">
                  No upcoming events yet
                </p>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Launch your first event and publish a custom registration page.
                </p>
                <Link
                  href="/dashboard/events/new"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  Create Event
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 hover:border-indigo-300 hover-lift bg-white"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            ev.status === "PUBLISHED"
                              ? "bg-emerald-100 text-emerald-800"
                              : ev.status === "TAKEN_DOWN"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {ev.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDate(ev.date)} • {ev.startTime}
                        </span>
                      </div>
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="block font-bold text-slate-900 hover:text-indigo-600 truncate"
                      >
                        {ev.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {ev._count.registrations} / {ev.maxCapacity} registered
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {ev.status === "PUBLISHED" && (
                        <Link
                          href={`/event/${ev.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Public
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        Manage
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {pastEvents.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900">
                  Past &amp; Cancelled Events
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {pastEvents.length}
                </span>
              </div>
              <div className="space-y-2.5">
                {pastEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="font-semibold text-sm text-slate-800 hover:text-indigo-600 truncate block"
                      >
                        {ev.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {formatDate(ev.date)} • {ev._count.registrations} registrations •{" "}
                        {ev.status}
                      </p>
                    </div>
                    <Link
                      href={`/dashboard/events/${ev.id}`}
                      className="text-xs font-semibold text-indigo-600 hover:underline shrink-0"
                    >
                      View
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Recent Registrations */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Recent Registrations</h2>
          {recentRegistrations.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No participant registrations yet. Publish an event and share its link!
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentRegistrations.map((reg) => (
                <div key={reg.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {reg.participantName}
                    </p>
                    <span className="rounded-full bg-indigo-50 text-indigo-700 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                      {reg.ticketCategory.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">{reg.participantEmail}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <Link
                      href={`/dashboard/events/${reg.event.id}/participants`}
                      className="text-indigo-600 hover:underline truncate"
                    >
                      {reg.event.title}
                    </Link>
                    <span>{formatDateTime(reg.createdAt)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
