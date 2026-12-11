"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Save,
  Trash2,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { FormField, FormFieldType } from "@/lib/types";
import { useToast } from "@/components/ui/ToastProvider";

const FIELD_TYPES: { value: FormFieldType; label: string }[] = [
  { value: "short_text", label: "Short Text" },
  { value: "long_text", label: "Long Text" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "number", label: "Number" },
  { value: "dropdown", label: "Dropdown" },
  { value: "radio", label: "Radio Buttons" },
  { value: "checkbox", label: "Checkboxes" },
  { value: "date", label: "Date" },
  { value: "file", label: "File Upload (Bonus)" },
];

const PRESET_FIELDS: Array<Omit<FormField, "id">> = [
  { label: "Full Name", type: "short_text", required: true, placeholder: "Enter full name" },
  { label: "Email Address", type: "email", required: true, placeholder: "you@example.com" },
  { label: "Phone Number", type: "phone", required: true, placeholder: "+91 98765 43210" },
  {
    label: "College / University",
    type: "short_text",
    required: false,
    placeholder: "Your college or university",
  },
  {
    label: "Course / Branch",
    type: "short_text",
    required: false,
    placeholder: "e.g. B.Tech Computer Science",
  },
  {
    label: "Year of Study",
    type: "dropdown",
    required: false,
    options: ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate", "Alumni"],
  },
  { label: "Company", type: "short_text", required: false, placeholder: "Company name" },
  { label: "Designation", type: "short_text", required: false, placeholder: "Job title" },
  { label: "Age", type: "number", required: false, validation: { min: 10, max: 100 } },
  {
    label: "Gender",
    type: "radio",
    required: false,
    options: ["Male", "Female", "Non-binary", "Prefer not to say"],
  },
  { label: "Address", type: "long_text", required: false, placeholder: "Full postal address" },
  { label: "Resume / ID Document", type: "file", required: false },
];

export function FormBuilder({
  eventId,
  initialSchema,
}: {
  eventId: string;
  initialSchema: FormField[];
}) {
  const { toast } = useToast();
  const [fields, setFields] = useState<FormField[]>(initialSchema);
  const [saving, setSaving] = useState(false);

  function addBlankField() {
    const newField: FormField = {
      id: `field_${Date.now()}`,
      label: "New Question",
      type: "short_text",
      required: false,
      placeholder: "",
      options: ["Option 1", "Option 2"],
    };
    setFields((prev) => [...prev, newField]);
  }

  function addPreset(preset: Omit<FormField, "id">) {
    const id = `field_${preset.label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")}_${Date.now().toString().slice(-4)}`;
    setFields((prev) => [...prev, { ...preset, id, options: preset.options || [] }]);
  }

  function updateField(index: number, patch: Partial<FormField>) {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...patch } : f))
    );
  }

  function moveField(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= fields.length) return;
    setFields((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeField(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (fields.some((f) => !f.label.trim())) {
      toast("Every field must have a label.", "error");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formSchema: fields }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to save form schema", "error");
      } else {
        toast("Registration form saved!", "success");
      }
    } catch {
      toast("Network error saving form", "error");
    } finally {
      setSaving(false);
    }
  }

  const hasOptions = (type: FormFieldType) =>
    type === "dropdown" || type === "radio" || type === "checkbox";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Presets */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Quick-Add Participant Fields</h2>
          </div>
          <p className="text-xs text-slate-500">
            Click any preset to add it immediately to your public registration form.
          </p>
          <div className="flex flex-wrap gap-2">
            {PRESET_FIELDS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => addPreset(preset)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Plus className="h-3 w-3" />
                {preset.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={addBlankField}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 px-4 py-2.5 text-sm font-semibold text-indigo-700 hover:bg-indigo-50"
          >
            <Plus className="h-4 w-4" />
            Add Custom Field
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving Form..." : "Save Registration Form"}
        </button>
      </div>

      {/* Right: Field list */}
      <div className="lg:col-span-8 space-y-4">
        {fields.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No form fields yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Add presets from the left panel or create a custom field.
            </p>
          </div>
        ) : (
          fields.map((field, idx) => (
            <div
              key={field.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Field #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveField(idx, -1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === fields.length - 1}
                    onClick={() => moveField(idx, 1)}
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                    title="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeField(idx)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    title="Delete field"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-5">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Field Label *
                  </label>
                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(idx, { label: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Field Type
                  </label>
                  <select
                    value={field.type}
                    onChange={(e) =>
                      updateField(idx, {
                        type: e.target.value as FormFieldType,
                        options:
                          field.options && field.options.length > 0
                            ? field.options
                            : ["Option 1", "Option 2"],
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3 flex items-end pb-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(e) => updateField(idx, { required: e.target.checked })}
                      className="h-4 w-4 rounded text-indigo-600 border-slate-300"
                    />
                    Required
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Placeholder
                  </label>
                  <input
                    type="text"
                    value={field.placeholder || ""}
                    onChange={(e) => updateField(idx, { placeholder: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Help Text (optional)
                  </label>
                  <input
                    type="text"
                    value={field.helpText || ""}
                    onChange={(e) => updateField(idx, { helpText: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                </div>
              </div>

              {/* Options editor for dropdown/radio/checkbox */}
              {hasOptions(field.type) && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Choice Options
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(idx, {
                          options: [
                            ...(field.options || []),
                            `Option ${(field.options?.length || 0) + 1}`,
                          ],
                        })
                      }
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      + Add Option
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {(field.options || []).map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const next = [...(field.options || [])];
                            next[optIdx] = e.target.value;
                            updateField(idx, { options: next });
                          }}
                          className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateField(idx, {
                              options: (field.options || []).filter((_, i) => i !== optIdx),
                            })
                          }
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Custom validation rules (Bonus) */}
              {(field.type === "short_text" || field.type === "long_text") && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Min Length (optional)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={field.validation?.minLength ?? ""}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            minLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Max Length (optional)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={field.validation?.maxLength ?? ""}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            maxLength: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}

              {field.type === "number" && (
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Min Value (optional)
                    </label>
                    <input
                      type="number"
                      value={field.validation?.min ?? ""}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            min: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">
                      Max Value (optional)
                    </label>
                    <input
                      type="number"
                      value={field.validation?.max ?? ""}
                      onChange={(e) =>
                        updateField(idx, {
                          validation: {
                            ...field.validation,
                            max: e.target.value ? Number(e.target.value) : undefined,
                          },
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
