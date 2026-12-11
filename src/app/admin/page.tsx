"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Ban,
  Building2,
  CheckCircle2,
  ExternalLink,
  Layers,
  Loader2,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/ui/ToastProvider";

interface AdminOrg {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
  _count: { events: number };
}

interface AdminEvent {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  status: string;
  takedownReason: string | null;
  maxCapacity: number;
  organization: { id: string; name: string; email: string; isActive: boolean };
  _count: { registrations: number };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrganizations: 0,
    activeOrganizations: 0,
    totalEvents: 0,
    publishedEvents: 0,
    totalRegistrations: 0,
  });
  const [orgs, setOrgs] = useState<AdminOrg[]>([]);
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [tab, setTab] = useState<"orgs" | "events">("orgs");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setStats(data.stats);
        setOrgs(data.organizations || []);
        setEvents(data.events || []);
      }
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  async function toggleOrgActive(org: AdminOrg) {
    const res = await fetch(`/api/admin/organizations/${org.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !org.isActive }),
    });
    if (res.ok) {
      toast(
        org.isActive
          ? `${org.name} deactivated`
          : `${org.name} activated`,
        "success"
      );
      loadOverview();
    } else {
      toast("Action failed", "error");
    }
  }

  async function moderateEvent(ev: AdminEvent, action: "TAKEDOWN" | "RESTORE") {
    let reason = "";
    if (action === "TAKEDOWN") {
      reason =
        prompt(`Enter takedown reason for "${ev.title}":`, "Policy violation") ||
        "Removed by platform administrator";
    }
    const res = await fetch(`/api/admin/events/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, reason }),
    });
    if (res.ok) {
      toast(
        action === "TAKEDOWN"
          ? `"${ev.title}" taken down`
          : `"${ev.title}" restored to Draft`,
        "success"
      );
      loadOverview();
    } else {
      toast("Action failed", "error");
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-aurora-light">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-6 w-6 text-indigo-600" />
              <span className="font-bold text-slate-900">
                EventForge Platform Admin
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
        {/* Platform Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Organizations</span>
              <Building2 className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.totalOrganizations}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {stats.activeOrganizations} active
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Total Events</span>
              <Layers className="h-5 w-5 text-cyan-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.totalEvents}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {stats.publishedEvents} published live
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 hover-lift">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Platform Registrations</span>
              <Users className="h-5 w-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">
              {stats.totalRegistrations}
            </p>
            <p className="text-xs text-slate-500 mt-1">Across all organizations</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("orgs")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === "orgs"
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            Organizations ({orgs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("events")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === "events"
                ? "bg-slate-900 text-white"
                : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            All Events ({events.length})
          </button>
        </div>

        {tab === "orgs" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Events</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orgs.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">{o.name}</td>
                    <td className="px-4 py-3 text-slate-600">{o.email}</td>
                    <td className="px-4 py-3 text-slate-600">{o._count.events}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          o.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {o.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleOrgActive(o)}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          o.isActive
                            ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                            : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        }`}
                      >
                        {o.isActive ? (
                          <>
                            <Ban className="h-3.5 w-3.5" />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "events" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Registrations</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{ev.title}</div>
                      {ev.status === "PUBLISHED" && (
                        <Link
                          href={`/event/${ev.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline"
                        >
                          /event/{ev.slug}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{ev.organization.name}</td>
                    <td className="px-4 py-3 text-slate-600">{formatDate(ev.date)}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {ev._count.registrations} / {ev.maxCapacity}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          ev.status === "PUBLISHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : ev.status === "TAKEN_DOWN"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {ev.status === "TAKEN_DOWN" ? (
                        <button
                          type="button"
                          onClick={() => moderateEvent(ev, "RESTORE")}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => moderateEvent(ev, "TAKEDOWN")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          Take Down
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
