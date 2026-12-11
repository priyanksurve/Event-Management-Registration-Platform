"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, Loader2, Search } from "lucide-react";
import type { FormField } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";

interface ParticipantRow {
  id: string;
  registrationCode: string;
  participantName: string;
  participantEmail: string;
  participantPhone: string | null;
  formData: Record<string, unknown>;
  createdAt: string;
  ticketCategory: { id: string; name: string };
}

export default function EventParticipantsPage({
  params,
}: {
  params: { id: string };
}) {
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [formSchema, setFormSchema] = useState<FormField[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [rows, setRows] = useState<ParticipantRow[]>([]);
  const [selected, setSelected] = useState<ParticipantRow | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (q.trim()) sp.set("q", q.trim());
      if (categoryId) sp.set("categoryId", categoryId);
      if (dateFrom) sp.set("dateFrom", dateFrom);
      if (dateTo) sp.set("dateTo", dateTo);

      const res = await fetch(
        `/api/events/${params.id}/participants?${sp.toString()}`
      );
      const data = await res.json();
      if (res.ok) {
        setFormSchema(data.formSchema || []);
        setCategories(data.ticketCategories || []);
        setRows(data.registrations || []);
      }
    } finally {
      setLoading(false);
    }
  }, [params.id, q, categoryId, dateFrom, dateTo]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  function getExportUrl() {
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (categoryId) sp.set("categoryId", categoryId);
    if (dateFrom) sp.set("dateFrom", dateFrom);
    if (dateTo) sp.set("dateTo", dateTo);
    return `/api/events/${params.id}/participants/export?${sp.toString()}`;
  }

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="lg:col-span-4">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Search Name, Email, Phone, or ID
          </label>
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search participants..."
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Ticket Category
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            From Date
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="lg:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">
            To Date
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="lg:col-span-2 flex justify-end">
          <a
            href={getExportUrl()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </a>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-500">
            No participants match the current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Reg ID</th>
                  <th className="px-4 py-3">Participant</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-indigo-700">
                      {r.registrationCode}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {r.participantName}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{r.participantEmail}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {r.participantPhone || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-indigo-50 text-indigo-700 px-2.5 py-0.5 text-xs font-semibold">
                        {r.ticketCategory.name}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatDateTime(r.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Full Details Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Participant: ${selected?.participantName || ""}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Registration ID</p>
                <p className="font-mono font-bold text-indigo-700">
                  {selected.registrationCode}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Ticket Category</p>
                <p className="font-semibold text-slate-900">
                  {selected.ticketCategory.name}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Submitted Form Responses
              </h4>
              {formSchema.map((field) => {
                const raw = selected.formData[field.id];
                const display = Array.isArray(raw)
                  ? raw.join(", ")
                  : raw !== undefined && raw !== null && raw !== ""
                    ? String(raw)
                    : "—";

                return (
                  <div
                    key={field.id}
                    className="flex flex-col border-b border-slate-100 pb-2"
                  >
                    <span className="text-xs font-medium text-slate-500">
                      {field.label}
                    </span>
                    {field.type === "file" && display.startsWith("/api/files/") ? (
                      <a
                        href={display}
                        target="_blank"
                        rel="noreferrer"
                        className="text-indigo-600 underline font-medium mt-0.5"
                      >
                        Open uploaded file
                      </a>
                    ) : (
                      <span className="text-slate-900 font-medium mt-0.5">
                        {display}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
