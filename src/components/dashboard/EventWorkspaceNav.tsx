"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Palette,
  ClipboardList,
  Ticket,
  Users,
  Settings2,
  ExternalLink,
  Globe,
  Lock,
  Unlock,
  Copy,
  Check,
  Trash2,
  Ban,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface EventNavProps {
  event: {
    id: string;
    slug: string;
    title: string;
    status: string;
    registrationsClosed: boolean;
    takedownReason?: string | null;
  };
}

export function EventWorkspaceNav({ event }: EventNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const base = `/dashboard/events/${event.id}`;
  const tabs = [
    { href: base, label: "Overview", icon: BarChart3, exact: true },
    { href: `${base}/builder`, label: "Landing Builder", icon: Palette },
    { href: `${base}/form`, label: "Form Builder", icon: ClipboardList },
    { href: `${base}/tickets`, label: "Tickets & Capacity", icon: Ticket },
    { href: `${base}/participants`, label: "Participants", icon: Users },
    { href: `${base}/edit`, label: "Event Details", icon: Settings2 },
  ];

  async function patchEvent(payload: Record<string, unknown>, successMsg: string) {
    setBusy(true);
    try {
      const res = await fetch(`/api/events/${event.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Action failed", "error");
      } else {
        toast(successMsg, "success");
        router.refresh();
      }
    } catch {
      toast("Network error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete "${event.title}" and all its registrations permanently?`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Event deleted", "success");
        router.push("/dashboard");
        router.refresh();
      } else {
        const j = await res.json();
        toast(j.error || "Failed to delete", "error");
      }
    } finally {
      setBusy(false);
    }
  }

  function copyPublicUrl() {
    const url = `${window.location.origin}/event/${event.slug}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast("Public link copied to clipboard", "success");
    setTimeout(() => setCopied(false), 2000);
  }

  const statusColors: Record<string, string> = {
    PUBLISHED: "bg-emerald-100 text-emerald-800 border-emerald-200",
    DRAFT: "bg-amber-100 text-amber-800 border-amber-200",
    CANCELLED: "bg-slate-200 text-slate-700 border-slate-300",
    TAKEN_DOWN: "bg-rose-100 text-rose-800 border-rose-200",
  };

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard"
              className="text-xs font-medium text-indigo-600 hover:underline"
            >
              ← All Events
            </Link>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                statusColors[event.status] || statusColors.DRAFT
              }`}
            >
              {event.status}
            </span>
            {event.registrationsClosed && event.status === "PUBLISHED" && (
              <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                Registrations Closed
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">
            {event.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono bg-slate-100 px-2 py-0.5 rounded">
              /event/{event.slug}
            </span>
            <button
              type="button"
              onClick={copyPublicUrl}
              className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
          {event.status === "TAKEN_DOWN" && event.takedownReason && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-1.5 mt-2">
              Admin takedown reason: {event.takedownReason}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {event.status === "PUBLISHED" && (
            <Link
              href={`/event/${event.slug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Live Page
            </Link>
          )}

          {event.status !== "TAKEN_DOWN" && (
            <>
              {event.status !== "PUBLISHED" ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => patchEvent({ status: "PUBLISHED" }, "Event published!")}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  <Globe className="h-3.5 w-3.5" />
                  Publish Event
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => patchEvent({ status: "DRAFT" }, "Event moved to Draft")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
                >
                  Unpublish
                </button>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  patchEvent(
                    { registrationsClosed: !event.registrationsClosed },
                    event.registrationsClosed
                      ? "Registrations reopened"
                      : "Registrations closed"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                {event.registrationsClosed ? (
                  <>
                    <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                    Reopen Regs
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-amber-600" />
                    Close Regs
                  </>
                )}
              </button>

              {event.status !== "CANCELLED" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Cancel this event?")) {
                      patchEvent({ status: "CANCELLED" }, "Event cancelled");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Ban className="h-3.5 w-3.5 text-slate-500" />
                  Cancel
                </button>
              )}
            </>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
