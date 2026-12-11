"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from "lucide-react";
import type {
  FaqItem,
  LandingPageConfig,
  LandingSection,
  LandingSectionType,
  LandingTemplateId,
  ScheduleItem,
  SpeakerItem,
  SponsorItem,
} from "@/lib/types";
import { useToast } from "@/components/ui/ToastProvider";
import { FileUpload } from "@/components/ui/FileUpload";
import {
  PublicEventRenderer,
  type PublicEventViewModel,
} from "@/components/builder/PublicEventRenderer";

const TEMPLATES: { id: LandingTemplateId; name: string; desc: string }[] = [
  {
    id: "modern-conference",
    name: "Modern Conference",
    desc: "Dark gradient hero, crisp cards, and modern contrast",
  },
  {
    id: "campus-fest",
    name: "Campus Fest",
    desc: "Vibrant multi-color gradient hero for student & community fests",
  },
  {
    id: "minimal-editorial",
    name: "Minimal Editorial",
    desc: "Clean typographic header with structured light/dark surface",
  },
];

const SECTION_CATALOG: { type: LandingSectionType; label: string }[] = [
  { type: "about", label: "About the Event" },
  { type: "schedule", label: "Event Schedule" },
  { type: "speakers", label: "Speakers / Guests" },
  { type: "sponsors", label: "Sponsors" },
  { type: "venue", label: "Venue Details" },
  { type: "faqs", label: "FAQs" },
  { type: "contact", label: "Contact Information" },
];

export function LandingPageBuilder({
  eventId,
  initialEvent,
}: {
  eventId: string;
  initialEvent: Omit<PublicEventViewModel, "landingPageConfig"> & {
    landingPageConfig: LandingPageConfig;
  };
}) {
  const { toast } = useToast();
  const [config, setConfig] = useState<LandingPageConfig>(initialEvent.landingPageConfig);
  const [bannerUrl, setBannerUrl] = useState(initialEvent.bannerUrl || "");
  const [logoUrl, setLogoUrl] = useState(initialEvent.logoUrl || "");
  const [activeTab, setActiveTab] = useState<"theme" | "hero" | "sections">("sections");
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(
    initialEvent.landingPageConfig.sections[0]?.id || null
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [saving, setSaving] = useState(false);

  function updateSection(id: string, patch: Partial<LandingSection>) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }

  function moveSection(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= config.sections.length) return;
    setConfig((prev) => {
      const next = [...prev.sections];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, sections: next };
    });
  }

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    setConfig((prev) => {
      const next = [...prev.sections];
      const [moved] = next.splice(dragIndex, 1);
      next.splice(targetIndex, 0, moved);
      return { ...prev, sections: next };
    });
    setDragIndex(null);
  }

  function addSection(type: LandingSectionType) {
    const label = SECTION_CATALOG.find((c) => c.type === type)?.label || "Section";
    const id = `sec-${type}-${Date.now().toString().slice(-4)}`;
    const defaults: Record<LandingSectionType, LandingSection["content"]> = {
      about: { body: initialEvent.description, highlights: [] },
      schedule: { items: [] },
      speakers: { items: [] },
      sponsors: { items: [] },
      venue: { address: initialEvent.venue, instructions: "", mapUrl: "" },
      faqs: { items: [] },
      contact: {
        email: initialEvent.contactEmail,
        phone: initialEvent.contactPhone,
        website: "",
        note: "",
      },
    };

    const newSec: LandingSection = {
      id,
      type,
      title: label,
      enabled: true,
      content: defaults[type],
    };

    setConfig((prev) => ({ ...prev, sections: [...prev.sections, newSec] }));
    setExpandedSectionId(id);
  }

  function removeSection(id: string) {
    setConfig((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
  }

  async function saveBuilder() {
    setSaving(true);
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landingPageConfig: config,
          bannerUrl: bannerUrl || null,
          logoUrl: logoUrl || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast(json.error || "Failed to save landing page", "error");
      } else {
        toast("Landing page saved!", "success");
      }
    } catch {
      toast("Network error saving landing page", "error");
    } finally {
      setSaving(false);
    }
  }

  const previewEvent: PublicEventViewModel = {
    ...initialEvent,
    bannerUrl,
    logoUrl,
    landingPageConfig: config,
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Editor */}
      <div className="xl:col-span-5 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {(
                [
                  { id: "sections", label: "Sections" },
                  { id: "hero", label: "Hero & Media" },
                  { id: "theme", label: "Style" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    activeTab === t.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={saveBuilder}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Page
            </button>
          </div>

          {/* STYLE TAB */}
          {activeTab === "theme" && (
            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Layout Template
                </label>
                <div className="space-y-2">
                  {TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setConfig((p) => ({ ...p, template: tpl.id }))}
                      className={`w-full rounded-xl border p-3 text-left transition-all ${
                        config.template === tpl.id
                          ? "border-indigo-600 bg-indigo-50/70"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <p className="text-sm font-semibold text-slate-900">{tpl.name}</p>
                      <p className="text-xs text-slate-500">{tpl.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.theme.primaryColor}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          theme: { ...p.theme, primaryColor: e.target.value },
                        }))
                      }
                      className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-slate-600">
                      {config.theme.primaryColor}
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={config.theme.accentColor}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          theme: { ...p.theme, accentColor: e.target.value },
                        }))
                      }
                      className="h-9 w-12 rounded border border-slate-300 cursor-pointer"
                    />
                    <span className="text-xs font-mono text-slate-600">
                      {config.theme.accentColor}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Surface
                  </label>
                  <select
                    value={config.theme.surfaceStyle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        theme: {
                          ...p.theme,
                          surfaceStyle: e.target.value as "light" | "slate" | "dark",
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="light">Clean White</option>
                    <option value="slate">Soft Slate</option>
                    <option value="dark">Dark Mode</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Font
                  </label>
                  <select
                    value={config.theme.fontFamily}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        theme: {
                          ...p.theme,
                          fontFamily: e.target.value as
                            | "sans"
                            | "display"
                            | "serif"
                            | "mono",
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="display">Space Grotesk</option>
                    <option value="sans">Inter Sans</option>
                    <option value="serif">Playfair Serif</option>
                    <option value="mono">JetBrains Mono</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Buttons
                  </label>
                  <select
                    value={config.theme.buttonStyle}
                    onChange={(e) =>
                      setConfig((p) => ({
                        ...p,
                        theme: {
                          ...p.theme,
                          buttonStyle: e.target.value as "rounded" | "pill" | "sharp",
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="rounded">Rounded</option>
                    <option value="pill">Pill</option>
                    <option value="sharp">Sharp</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* HERO & MEDIA TAB */}
          {activeTab === "hero" && (
            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hero Headline
                </label>
                <input
                  type="text"
                  value={config.hero.headline}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      hero: { ...p.hero, headline: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hero Subheadline
                </label>
                <textarea
                  rows={3}
                  value={config.hero.subheadline}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      hero: { ...p.hero, subheadline: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Primary CTA Button Text
                </label>
                <input
                  type="text"
                  value={config.hero.ctaText}
                  onChange={(e) =>
                    setConfig((p) => ({
                      ...p,
                      hero: { ...p.hero, ctaText: e.target.value },
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Hero Highlights
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((p) => ({
                        ...p,
                        hero: {
                          ...p.hero,
                          highlights: [...p.hero.highlights, "New highlight"],
                        },
                      }))
                    }
                    className="text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    + Add Highlight
                  </button>
                </div>
                {config.hero.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={h}
                      onChange={(e) =>
                        setConfig((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            highlights: p.hero.highlights.map((item, idx) =>
                              idx === i ? e.target.value : item
                            ),
                          },
                        }))
                      }
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfig((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            highlights: p.hero.highlights.filter((_, idx) => idx !== i),
                          },
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <FileUpload
                label="Custom Banner Image"
                value={bannerUrl}
                onChange={setBannerUrl}
                previewClassName="h-20 w-36 object-cover rounded-lg"
              />
              <FileUpload
                label="Event Logo"
                value={logoUrl}
                onChange={setLogoUrl}
                previewClassName="h-16 w-16 object-cover rounded-lg"
              />
            </div>
          )}

          {/* SECTIONS TAB */}
          {activeTab === "sections" && (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-slate-500">
                Drag handles or use arrows to reorder sections. Click a section to edit its content.
              </p>

              <div className="space-y-2">
                {config.sections.map((section, idx) => {
                  const expanded = expandedSectionId === section.id;
                  return (
                    <div
                      key={section.id}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDrop(idx)}
                      className={`rounded-xl border transition-all ${
                        dragIndex === idx
                          ? "border-indigo-500 bg-indigo-50/40"
                          : "border-slate-200 bg-slate-50/60"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="h-4 w-4 text-slate-400 cursor-grab shrink-0" />
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSectionId(expanded ? null : section.id)
                            }
                            className="text-left text-sm font-semibold text-slate-800 truncate hover:text-indigo-600"
                          >
                            {section.title}
                          </button>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(section.id, { enabled: !section.enabled })
                            }
                            className="rounded p-1 text-slate-500 hover:bg-white"
                            title={section.enabled ? "Hide section" : "Show section"}
                          >
                            {section.enabled ? (
                              <Eye className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSection(idx, -1)}
                            className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === config.sections.length - 1}
                            onClick={() => moveSection(idx, 1)}
                            className="rounded p-1 text-slate-500 hover:bg-white disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(section.id)}
                            className="rounded p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="border-t border-slate-200 bg-white p-3.5 space-y-3 rounded-b-xl">
                          <div>
                            <label className="block text-xs font-medium text-slate-600 mb-1">
                              Section Heading
                            </label>
                            <input
                              type="text"
                              value={section.title}
                              onChange={(e) =>
                                updateSection(section.id, { title: e.target.value })
                              }
                              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                            />
                          </div>

                          {section.type === "about" && (
                            <div className="space-y-2.5">
                              <textarea
                                rows={4}
                                value={section.content.body || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, body: e.target.value },
                                  })
                                }
                                placeholder="Write about your event..."
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-slate-600">
                                  Key Highlights
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSection(section.id, {
                                      content: {
                                        ...section.content,
                                        highlights: [
                                          ...(section.content.highlights || []),
                                          "New highlight",
                                        ],
                                      },
                                    })
                                  }
                                  className="text-xs font-semibold text-indigo-600"
                                >
                                  + Add
                                </button>
                              </div>
                              {(section.content.highlights || []).map((hl, hIdx) => (
                                <div key={hIdx} className="flex gap-1.5">
                                  <input
                                    type="text"
                                    value={hl}
                                    onChange={(e) =>
                                      updateSection(section.id, {
                                        content: {
                                          ...section.content,
                                          highlights: (
                                            section.content.highlights || []
                                          ).map((x, i) => (i === hIdx ? e.target.value : x)),
                                        },
                                      })
                                    }
                                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSection(section.id, {
                                        content: {
                                          ...section.content,
                                          highlights: (
                                            section.content.highlights || []
                                          ).filter((_, i) => i !== hIdx),
                                        },
                                      })
                                    }
                                    className="text-rose-500 p-1"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {section.type === "schedule" && (
                            <ScheduleEditor
                              items={(section.content.items || []) as ScheduleItem[]}
                              onChange={(items) =>
                                updateSection(section.id, {
                                  content: { ...section.content, items },
                                })
                              }
                            />
                          )}

                          {section.type === "speakers" && (
                            <SpeakersEditor
                              items={(section.content.items || []) as SpeakerItem[]}
                              onChange={(items) =>
                                updateSection(section.id, {
                                  content: { ...section.content, items },
                                })
                              }
                            />
                          )}

                          {section.type === "sponsors" && (
                            <SponsorsEditor
                              items={(section.content.items || []) as SponsorItem[]}
                              onChange={(items) =>
                                updateSection(section.id, {
                                  content: { ...section.content, items },
                                })
                              }
                            />
                          )}

                          {section.type === "venue" && (
                            <div className="space-y-2">
                              <input
                                type="text"
                                value={section.content.address || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, address: e.target.value },
                                  })
                                }
                                placeholder="Venue address"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <textarea
                                rows={2}
                                value={section.content.instructions || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: {
                                      ...section.content,
                                      instructions: e.target.value,
                                    },
                                  })
                                }
                                placeholder="Check-in or arrival instructions"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="url"
                                value={section.content.mapUrl || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, mapUrl: e.target.value },
                                  })
                                }
                                placeholder="Google Maps link (optional)"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          )}

                          {section.type === "faqs" && (
                            <FaqsEditor
                              items={(section.content.items || []) as FaqItem[]}
                              onChange={(items) =>
                                updateSection(section.id, {
                                  content: { ...section.content, items },
                                })
                              }
                            />
                          )}

                          {section.type === "contact" && (
                            <div className="space-y-2">
                              <input
                                type="email"
                                value={section.content.email || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, email: e.target.value },
                                  })
                                }
                                placeholder="Contact email"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={section.content.phone || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, phone: e.target.value },
                                  })
                                }
                                placeholder="Contact phone"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="url"
                                value={section.content.website || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, website: e.target.value },
                                  })
                                }
                                placeholder="Website URL (optional)"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={section.content.note || ""}
                                onChange={(e) =>
                                  updateSection(section.id, {
                                    content: { ...section.content, note: e.target.value },
                                  })
                                }
                                placeholder="Short contact note"
                                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-slate-200">
                <p className="text-xs font-semibold text-slate-600 mb-2">Add Section</p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTION_CATALOG.map((cat) => (
                    <button
                      key={cat.type}
                      type="button"
                      onClick={() => addSection(cat.type)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                    >
                      <Plus className="h-3 w-3" />
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Live Preview */}
      <div className="xl:col-span-7 space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5">
          <span className="text-xs font-semibold text-slate-700">
            Live Page Preview (WYSIWYG)
          </span>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              className={`rounded p-1.5 ${
                viewport === "desktop" ? "bg-white shadow-xs text-indigo-600" : "text-slate-500"
              }`}
              title="Desktop view"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("tablet")}
              className={`rounded p-1.5 ${
                viewport === "tablet" ? "bg-white shadow-xs text-indigo-600" : "text-slate-500"
              }`}
              title="Tablet view"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              className={`rounded p-1.5 ${
                viewport === "mobile" ? "bg-white shadow-xs text-indigo-600" : "text-slate-500"
              }`}
              title="Mobile view"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-300 bg-slate-200/70 p-3 overflow-auto max-h-[82vh]">
          <div
            className={`mx-auto overflow-hidden rounded-xl shadow-xl border border-slate-300 transition-all ${
              viewport === "mobile"
                ? "max-w-[390px]"
                : viewport === "tablet"
                  ? "max-w-[768px]"
                  : "w-full"
            }`}
          >
            <PublicEventRenderer event={previewEvent} previewMode />
          </div>
        </div>
      </div>
    </div>
  );
}

function ScheduleEditor({
  items,
  onChange,
}: {
  items: ScheduleItem[];
  onChange: (next: ScheduleItem[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 bg-slate-50">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={item.time}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, time: e.target.value } : x)))
              }
              placeholder="10:00 AM"
              className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <input
              type="text"
              value={item.title}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x)))
              }
              placeholder="Session title"
              className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-rose-500 p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <input
            type="text"
            value={item.speaker || ""}
            onChange={(e) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, speaker: e.target.value } : x)))
            }
            placeholder="Speaker (optional)"
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
          <input
            type="text"
            value={item.description || ""}
            onChange={(e) =>
              onChange(
                items.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x))
              )
            }
            placeholder="Description"
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            { id: `sch-${Date.now()}`, time: "11:00 AM", title: "New Session", speaker: "", description: "" },
          ])
        }
        className="text-xs font-semibold text-indigo-600 hover:underline"
      >
        + Add Schedule Slot
      </button>
    </div>
  );
}

function SpeakersEditor({
  items,
  onChange,
}: {
  items: SpeakerItem[];
  onChange: (next: SpeakerItem[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 bg-slate-50">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={item.name}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
              }
              placeholder="Speaker Name"
              className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-rose-500 p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <input
            type="text"
            value={item.role}
            onChange={(e) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, role: e.target.value } : x)))
            }
            placeholder="Role / Company"
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
          <input
            type="text"
            value={item.bio || ""}
            onChange={(e) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, bio: e.target.value } : x)))
            }
            placeholder="Short bio"
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
          <FileUpload
            value={item.photoUrl || ""}
            onChange={(url) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, photoUrl: url } : x)))
            }
            previewClassName="h-10 w-10 rounded-full object-cover"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            { id: `spk-${Date.now()}`, name: "Guest Speaker", role: "Role / Organization", bio: "", photoUrl: "" },
          ])
        }
        className="text-xs font-semibold text-indigo-600 hover:underline"
      >
        + Add Speaker
      </button>
    </div>
  );
}

function SponsorsEditor({
  items,
  onChange,
}: {
  items: SponsorItem[];
  onChange: (next: SponsorItem[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 bg-slate-50">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={item.name}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
              }
              placeholder="Sponsor Name"
              className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <input
              type="text"
              value={item.tier || ""}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, tier: e.target.value } : x)))
              }
              placeholder="Tier (Gold)"
              className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-rose-500 p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <FileUpload
            value={item.logoUrl || ""}
            onChange={(url) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, logoUrl: url } : x)))
            }
            previewClassName="h-10 w-16 object-contain"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            { id: `spn-${Date.now()}`, name: "Sponsor Name", tier: "Partner", logoUrl: "" },
          ])
        }
        className="text-xs font-semibold text-indigo-600 hover:underline"
      >
        + Add Sponsor
      </button>
    </div>
  );
}

function FaqsEditor({
  items,
  onChange,
}: {
  items: FaqItem[];
  onChange: (next: FaqItem[]) => void;
}) {
  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => (
        <div key={item.id} className="rounded-lg border border-slate-200 p-2.5 space-y-1.5 bg-slate-50">
          <div className="flex gap-1.5">
            <input
              type="text"
              value={item.question}
              onChange={(e) =>
                onChange(items.map((x, i) => (i === idx ? { ...x, question: e.target.value } : x)))
              }
              placeholder="Question"
              className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="text-rose-500 p-1"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
          <textarea
            rows={2}
            value={item.answer}
            onChange={(e) =>
              onChange(items.map((x, i) => (i === idx ? { ...x, answer: e.target.value } : x)))
            }
            placeholder="Answer"
            className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([
            ...items,
            { id: `faq-${Date.now()}`, question: "New Question?", answer: "Answer here." },
          ])
        }
        className="text-xs font-semibold text-indigo-600 hover:underline"
      >
        + Add FAQ
      </button>
    </div>
  );
}
