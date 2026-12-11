import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Users, Ticket, Calendar, ArrowRight } from "lucide-react";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { RegistrationsChart } from "@/components/dashboard/RegistrationsChart";
import { AnimatedNumber } from "@/components/ui/Motion";

export const dynamic = "force-dynamic";

export default async function EventOverviewPage({
  params,
}: {
  params: { id: string };
}) {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: org.id },
    include: {
      ticketCategories: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { registrations: true } } },
      },
      registrations: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          registrationCode: true,
          participantName: true,
          participantEmail: true,
          createdAt: true,
          ticketCategory: { select: { name: true } },
        },
      },
    },
  });

  if (!event) notFound();

  const totalRegistrations = event.registrations.length;
  const seatsRemaining = Math.max(0, event.maxCapacity - totalRegistrations);

  // Build 14-day time series
  const dayCounts = new Map<string, number>();
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    dayCounts.set(d.toISOString().slice(0, 10), 0);
  }
  for (const r of event.registrations) {
    const key = new Date(r.createdAt).toISOString().slice(0, 10);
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

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Total Registrations</span>
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            <AnimatedNumber value={totalRegistrations} />
          </p>
          <p className="text-xs text-slate-500 mt-1">Out of {event.maxCapacity} max seats</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Seats Remaining</span>
            <Ticket className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            <AnimatedNumber value={seatsRemaining} />
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {Math.round((totalRegistrations / Math.max(1, event.maxCapacity)) * 100)}% filled
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
          <div className="flex items-center justify-between text-slate-500 text-sm">
            <span>Event Schedule</span>
            <Calendar className="h-5 w-5 text-cyan-600" />
          </div>
          <p className="text-lg font-bold text-slate-900 mt-2">{formatDate(event.date)}</p>
          <p className="text-xs text-slate-500 mt-1">
            {event.startTime} – {event.endTime} • {event.mode}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <RegistrationsChart data={timeSeries} />
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Tickets by Category
            </h3>
            <Link
              href={`/dashboard/events/${event.id}/tickets`}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              Manage
            </Link>
          </div>
          <div className="space-y-3">
            {event.ticketCategories.map((cat) => {
              const count = cat._count.registrations;
              const pct = Math.min(100, Math.round((count / Math.max(1, cat.capacity)) * 100));
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">{cat.name}</span>
                    <span className="text-xs text-slate-500">
                      {count} / {cat.capacity} ({Math.max(0, cat.capacity - count)} left)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Latest registrations preview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">Latest Participants</h3>
          <Link
            href={`/dashboard/events/${event.id}/participants`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
          >
            View all &amp; export CSV
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {event.registrations.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No registrations received yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="py-2.5 pr-4">Reg ID</th>
                  <th className="py-2.5 pr-4">Participant</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5">Category</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {event.registrations.slice(0, 6).map((reg) => (
                  <tr key={reg.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs text-indigo-700 font-semibold">
                      {reg.registrationCode}
                    </td>
                    <td className="py-2.5 pr-4 font-medium text-slate-900">
                      {reg.participantName}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600">{reg.participantEmail}</td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        {reg.ticketCategory.name}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
