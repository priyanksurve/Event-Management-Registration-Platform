"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";

interface TicketRow {
  id?: string;
  name: string;
  description: string;
  capacity: number;
  isActive: boolean;
  registeredCount?: number;
}

export default function EventTicketsPage({
  params,
}: {
  params: { id: string };
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [maxCapacity, setMaxCapacity] = useState(200);
  const [regStartDate, setRegStartDate] = useState("");
  const [regEndDate, setRegEndDate] = useState("");
  const [categories, setCategories] = useState<TicketRow[]>([]);

  useEffect(() => {
    fetch(`/api/events/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.event) {
          setMaxCapacity(data.event.maxCapacity);
          setRegStartDate(
            data.event.regStartDate
              ? new Date(data.event.regStartDate).toISOString().slice(0, 16)
              : ""
          );
          setRegEndDate(
            data.event.regEndDate
              ? new Date(data.event.regEndDate).toISOString().slice(0, 16)
              : ""
          );
          setCategories(
            (data.event.ticketCategories || []).map(
              (c: {
                id: string;
                name: string;
                description: string | null;
                capacity: number;
                isActive: boolean;
                _count?: { registrations: number };
              }) => ({
                id: c.id,
                name: c.name,
                description: c.description || "",
                capacity: c.capacity,
                isActive: c.isActive,
                registeredCount: c._count?.registrations || 0,
              })
            )
          );
        }
      })
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${params.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          maxCapacity,
          regStartDate: regStartDate || null,
          regEndDate: regEndDate || null,
          ticketCategories: categories.map((c) => ({
            id: c.id,
            name: c.name,
            description: c.description,
            capacity: Number(c.capacity),
            isActive: c.isActive,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to save ticket settings", "error");
      } else {
        toast("Ticket categories & capacity updated!", "success");
      }
    } catch {
      toast("Network error", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Event Registration Limits &amp; Dates
        </h2>
        <p className="text-xs text-slate-500">
          All tickets are free. Registrations close automatically once total capacity is reached or the end date passes.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Max Event Registrations *
            </label>
            <input
              type="number"
              min={1}
              required
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registration Opens
            </label>
            <input
              type="datetime-local"
              value={regStartDate}
              onChange={(e) => setRegStartDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registration Closes
            </label>
            <input
              type="datetime-local"
              value={regEndDate}
              onChange={(e) => setRegEndDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Free Ticket Categories</h2>
          <button
            type="button"
            onClick={() =>
              setCategories((prev) => [
                ...prev,
                { name: "", description: "", capacity: 50, isActive: true, registeredCount: 0 },
              ])
            }
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Category
          </button>
        </div>

        <div className="space-y-3">
          {categories.map((cat, idx) => (
            <div
              key={cat.id || idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 items-end"
            >
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={cat.name}
                  onChange={(e) =>
                    setCategories((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c))
                    )
                  }
                  placeholder="General / VIP"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  value={cat.description}
                  onChange={(e) =>
                    setCategories((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, description: e.target.value } : c
                      )
                    )
                  }
                  placeholder="Optional perks or eligibility"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Quota ({cat.registeredCount || 0} used)
                </label>
                <input
                  type="number"
                  min={Math.max(1, cat.registeredCount || 0)}
                  required
                  value={cat.capacity}
                  onChange={(e) =>
                    setCategories((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, capacity: Number(e.target.value) } : c
                      )
                    )
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2 flex items-center pb-2">
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cat.isActive}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, isActive: e.target.checked } : c
                        )
                      )
                    }
                    className="h-4 w-4 rounded text-indigo-600"
                  />
                  Active
                </label>
              </div>

              <div className="sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  disabled={categories.length <= 1 || (cat.registeredCount || 0) > 0}
                  onClick={() =>
                    setCategories((prev) => prev.filter((_, i) => i !== idx))
                  }
                  title={
                    (cat.registeredCount || 0) > 0
                      ? "Cannot delete category with existing registrations"
                      : "Remove category"
                  }
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        Save Ticket Settings
      </button>
    </form>
  );
}
