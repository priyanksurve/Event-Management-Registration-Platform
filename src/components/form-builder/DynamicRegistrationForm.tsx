"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Ticket, AlertTriangle } from "lucide-react";
import type { FormField, TicketCategoryDTO } from "@/lib/types";
import { validateDynamicSubmission } from "@/lib/validators";
import { FileUpload } from "@/components/ui/FileUpload";

interface DynamicRegistrationFormProps {
  slug: string;
  formSchema: FormField[];
  ticketCategories: TicketCategoryDTO[];
  registrationState: "OPEN" | "CLOSED" | "NOT_STARTED" | "ENDED" | "SOLD_OUT";
  totalRemaining: number;
  primaryColor?: string;
  buttonRadiusClass?: string;
  previewMode?: boolean;
}

export function DynamicRegistrationForm({
  slug,
  formSchema,
  ticketCategories,
  registrationState,
  totalRemaining,
  primaryColor = "#4f46e5",
  buttonRadiusClass = "rounded-xl",
  previewMode = false,
}: DynamicRegistrationFormProps) {
  const router = useRouter();
  const availableCategories = ticketCategories.filter((c) => c.isActive);
  const firstAvailable = availableCategories.find((c) => (c.remaining ?? c.capacity) > 0);

  const [selectedCategoryId, setSelectedCategoryId] = useState(
    firstAvailable?.id || availableCategories[0]?.id || ""
  );
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isOpen = registrationState === "OPEN" && totalRemaining > 0;

  function setValue(fieldId: string, val: unknown) {
    setValues((prev) => ({ ...prev, [fieldId]: val }));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
  }

  function toggleCheckboxOption(fieldId: string, option: string) {
    const current = Array.isArray(values[fieldId]) ? (values[fieldId] as string[]) : [];
    const next = current.includes(option)
      ? current.filter((item) => item !== option)
      : [...current, option];
    setValue(fieldId, next);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (previewMode) return;

    setSubmitError("");
    if (!selectedCategoryId) {
      setSubmitError("Please select a ticket category.");
      return;
    }

    const errors = validateDynamicSubmission(formSchema, values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please review the highlighted fields below.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/events/${slug}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketCategoryId: selectedCategoryId,
          formData: values,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        if (json.fieldErrors) setFieldErrors(json.fieldErrors);
        setSubmitError(json.error || "Registration failed.");
      } else {
        router.push(json.confirmationPath);
      }
    } catch {
      setSubmitError("Network error while submitting registration.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen && !previewMode) {
    const messages: Record<string, string> = {
      CLOSED: "Registrations have been closed by the organizer.",
      NOT_STARTED: "Registrations have not opened yet. Check back soon!",
      ENDED: "The registration deadline for this event has passed.",
      SOLD_OUT: "All seats for this event are currently full.",
    };
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center space-y-2">
        <AlertTriangle className="h-8 w-8 text-amber-600 mx-auto" />
        <h3 className="text-lg font-bold text-amber-950">Registrations Unavailable</h3>
        <p className="text-sm text-amber-800">
          {messages[registrationState] || "Registration is currently closed."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Ticket Category Selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Ticket className="h-4 w-4 text-indigo-600" />
            Select Free Ticket Category *
          </label>
          <span className="text-xs font-medium text-slate-500">
            {totalRemaining} total seats left
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {availableCategories.map((cat) => {
            const rem = cat.remaining ?? cat.capacity;
            const soldOut = rem <= 0;
            const selected = selectedCategoryId === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                disabled={soldOut}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 active:scale-[0.99] ${
                  soldOut
                    ? "border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed"
                    : selected
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/20 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:-translate-y-0.5"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900">
                      {cat.name}
                    </span>
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[11px] font-semibold">
                      FREE
                    </span>
                  </div>
                  {cat.description && (
                    <p className="text-xs text-slate-600 mt-0.5">{cat.description}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`text-xs font-semibold ${
                      soldOut ? "text-rose-600" : "text-slate-700"
                    }`}
                  >
                    {soldOut ? "Sold Out" : `${rem} left`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Fields */}
      <div className="space-y-4">
        {formSchema.map((field) => {
          const err = fieldErrors[field.id];
          const val = values[field.id];

          return (
            <div key={field.id} className="space-y-1.5">
              <label className="block text-sm font-medium text-slate-800">
                {field.label}
                {field.required && <span className="text-rose-600 ml-1">*</span>}
              </label>

              {field.type === "long_text" ? (
                <textarea
                  rows={3}
                  value={String(val ?? "")}
                  onChange={(e) => setValue(field.id, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              ) : field.type === "dropdown" ? (
                <select
                  value={String(val ?? "")}
                  onChange={(e) => setValue(field.id, e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="">{field.placeholder || "Select an option"}</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : field.type === "radio" ? (
                <div className="space-y-2 pt-1">
                  {(field.options || []).map((opt) => (
                    <label
                      key={opt}
                      className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={field.id}
                        checked={val === opt}
                        onChange={() => setValue(field.id, opt)}
                        className="h-4 w-4 text-indigo-600 border-slate-300"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              ) : field.type === "checkbox" ? (
                <div className="space-y-2 pt-1">
                  {(field.options || []).map((opt) => {
                    const checked = Array.isArray(val) && val.includes(opt);
                    return (
                      <label
                        key={opt}
                        className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCheckboxOption(field.id, opt)}
                          className="h-4 w-4 rounded text-indigo-600 border-slate-300"
                        />
                        <span>{opt}</span>
                      </label>
                    );
                  })}
                </div>
              ) : field.type === "file" ? (
                previewMode ? (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                    File upload control (PDF, DOC, or Image up to 5MB)
                  </div>
                ) : (
                  <FileUpload
                    value={String(val ?? "")}
                    onChange={(url) => setValue(field.id, url)}
                    kind="document"
                    accept="image/*,.pdf,.doc,.docx"
                    helperText="PDF, Word document, or image (max 5MB)"
                  />
                )
              ) : (
                <input
                  type={
                    field.type === "email"
                      ? "email"
                      : field.type === "phone"
                        ? "tel"
                        : field.type === "number"
                          ? "number"
                          : field.type === "date"
                            ? "date"
                            : "text"
                  }
                  value={String(val ?? "")}
                  onChange={(e) => setValue(field.id, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
              )}

              {field.helpText && (
                <p className="text-xs text-slate-500">{field.helpText}</p>
              )}
              {err && <p className="text-xs font-medium text-rose-600">{err}</p>}
            </div>
          );
        })}
      </div>

      {submitError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {submitError}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || previewMode || !selectedCategoryId}
        style={{ backgroundColor: primaryColor }}
        className={`w-full inline-flex items-center justify-center gap-2 ${buttonRadiusClass} px-5 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60 transition-opacity`}
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Completing Registration...
          </>
        ) : previewMode ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Complete Free Registration (Preview)
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Complete Free Registration
          </>
        )}
      </button>
    </form>
  );
}
