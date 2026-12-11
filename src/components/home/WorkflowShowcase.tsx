"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Zap,
  Palette,
  Globe,
  QrCode,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Layers,
  Sliders,
  Download,
} from "lucide-react";

interface WorkflowStep {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  sub: string;
  badge: string;
  title: string;
  description: string;
  bullets: string[];
  primaryCta: { label: string; href: string; external?: boolean };
  secondaryCta?: { label: string; href: string; external?: boolean };
  previewCard: {
    header: string;
    rows: { label: string; value: string }[];
  };
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: "create",
    icon: Zap,
    label: "1. Create Event",
    sub: "Guided 4-step setup",
    badge: "Step 1 • Event Wizard",
    title: "Launch a complete event in 4 guided steps",
    description:
      "Configure your event basics, venue or online meeting link, upload custom banners, logos, gallery photos, promo videos, and define free ticket categories with registration start/end dates.",
    bullets: [
      "Step 1: Name, custom URL slug, category, date & time",
      "Step 2: In-person, Online, or Hybrid venue & contact details",
      "Step 3: Event banner, logo, multi-image gallery & YouTube/Vimeo video",
      "Step 4: Free ticket categories (General, Student Pass, VIP) & seat limits",
    ],
    primaryCta: {
      label: "Open 4-Step Event Wizard",
      href: "/dashboard/events/new",
    },
    secondaryCta: {
      label: "Create Org Account First",
      href: "/signup",
    },
    previewCard: {
      header: "Wizard Progress Preview",
      rows: [
        { label: "Event Mode", value: "Offline / Online / Hybrid" },
        { label: "Media", value: "Banner + Logo + Gallery + Video" },
        { label: "Ticket Quotas", value: "Per-category + Global Cap" },
        { label: "Auto-Slug", value: "/event/your-event-name" },
      ],
    },
  },
  {
    id: "design",
    icon: Palette,
    label: "2. Design Page",
    sub: "Live WYSIWYG builder",
    badge: "Step 2 • No-Code Builder",
    title: "Design your landing page without writing any code",
    description:
      "Pick from 3 curated templates, customize brand colors, fonts, surfaces, and button styles, edit hero highlights, and drag-and-drop all 7 content sections with a live Desktop, Tablet, and Mobile preview.",
    bullets: [
      "3 Templates: Modern Conference, Campus Fest, Minimal Editorial",
      "Drag-and-drop + up/down reordering for About, Schedule, Speakers, Sponsors, Venue, FAQs & Contact",
      "Real-time theme controls: colors, 4 fonts, dark/light surfaces",
      "Paired with the Dynamic Registration Form Builder (10 field types)",
    ],
    primaryCta: {
      label: "Open Organizer Studio",
      href: "/dashboard",
    },
    secondaryCta: {
      label: "View Built Demo Page",
      href: "/event/techfest-2027",
      external: true,
    },
    previewCard: {
      header: "Builder Controls & Sections",
      rows: [
        { label: "Templates", value: "Conference • Campus • Editorial" },
        { label: "Sections", value: "7 Modular Drag & Drop Blocks" },
        { label: "Form Fields", value: "Text, Dropdown, Radio, File, Date" },
        { label: "Preview", value: "Desktop / Tablet / Mobile" },
      ],
    },
  },
  {
    id: "publish",
    icon: Globe,
    label: "3. Publish Link",
    sub: "Instant public URL",
    badge: "Step 3 • Public Sharing",
    title: "Go live with a clean, readable public event link",
    description:
      "Publish your event in one click to generate a public page anyone can open without logging in. Pause, unpublish, or close registrations anytime while keeping seat counts accurate.",
    bullets: [
      "Clean readable URLs like /event/techfest-2027",
      "Live remaining-seat counters per ticket category",
      "Automatic cutoff when capacity fills or registration end date passes",
      "One-click Publish, Unpublish, Close/Reopen, or Cancel controls",
    ],
    primaryCta: {
      label: "Visit Live Demo (/event/techfest-2027)",
      href: "/event/techfest-2027",
      external: true,
    },
    secondaryCta: {
      label: "Manage Events in Dashboard",
      href: "/dashboard",
    },
    previewCard: {
      header: "Live Public Link Status",
      rows: [
        { label: "Public URL", value: "/event/techfest-2027" },
        { label: "Auth Required", value: "None (Public Access)" },
        { label: "Seat Lock", value: "Transactional DB Check" },
        { label: "Status Controls", value: "Publish / Draft / Close" },
      ],
    },
  },
  {
    id: "collect",
    icon: QrCode,
    label: "4. Collect & Export",
    sub: "QR passes + CSV",
    badge: "Step 4 • Attendees & Analytics",
    title: "Issue instant QR passes and export participant CSVs",
    description:
      "Every participant gets a unique registration ID, confirmation email, and downloadable PNG QR ticket pass. Organizers track daily trends, search/filter attendees, inspect responses, and export CSVs.",
    bullets: [
      "Unique registration IDs (e.g. REG-2026-A101B2) & QR code ticket pass",
      "Confirmation emails via SMTP or Ethereal sandbox fallback",
      "Search by name/email/phone & filter by ticket category or date",
      "1-click CSV export including every dynamic form column",
    ],
    primaryCta: {
      label: "View Sample QR Ticket Pass",
      href: "/event/techfest-2027/confirmation/REG-2026-A101B2",
      external: true,
    },
    secondaryCta: {
      label: "Open Analytics Dashboard",
      href: "/dashboard",
    },
    previewCard: {
      header: "Attendee Pass & Export",
      rows: [
        { label: "Sample Pass ID", value: "REG-2026-A101B2" },
        { label: "Ticket Export", value: "Download PNG / Print Pass" },
        { label: "Email Delivery", value: "Nodemailer SMTP / Ethereal" },
        { label: "Data Export", value: "Full Dynamic Fields CSV" },
      ],
    },
  },
];

export function WorkflowShowcase() {
  const [activeId, setActiveId] = useState<string>("create");
  const [copiedDemo, setCopiedDemo] = useState(false);

  const activeIndex = Math.max(
    0,
    WORKFLOW_STEPS.findIndex((s) => s.id === activeId)
  );
  const active = WORKFLOW_STEPS[activeIndex] || WORKFLOW_STEPS[0];

  function handleBackStep() {
    if (activeIndex > 0) {
      setActiveId(WORKFLOW_STEPS[activeIndex - 1].id);
    }
  }

  function handleNextStep() {
    if (activeIndex < WORKFLOW_STEPS.length - 1) {
      setActiveId(WORKFLOW_STEPS[activeIndex + 1].id);
    }
  }

  function copyDemoLink() {
    const url = `${window.location.origin}/event/techfest-2027`;
    navigator.clipboard.writeText(url);
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 2000);
  }

  return (
    <section className="mt-14 space-y-4">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
          Interactive Platform Walkthrough — Click any step
        </p>
        <span className="text-xs text-slate-400 hidden sm:inline">
          Select a step below to inspect &amp; jump straight in
        </span>
      </div>

      {/* 4 Interactive Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-3 backdrop-blur-md">
        {WORKFLOW_STEPS.map((s) => {
          const Icon = s.icon;
          const isActive = s.id === active.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveId(s.id)}
              aria-pressed={isActive}
              className={`group flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-300 btn-press ${
                isActive
                  ? "border-indigo-400 bg-indigo-600/20 shadow-lg shadow-indigo-950/60 ring-1 ring-indigo-400/50"
                  : "border-slate-800/90 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900"
              }`}
            >
              <div
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 ${
                  isActive
                    ? "bg-indigo-500 text-white shadow-md shadow-indigo-500/30"
                    : "bg-indigo-500/15 text-indigo-400"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p
                  className={`text-sm font-bold truncate ${
                    isActive ? "text-white" : "text-slate-200"
                  }`}
                >
                  {s.label}
                </p>
                <p className="text-xs text-slate-400 truncate">{s.sub}</p>
              </div>
              <ArrowRight
                className={`h-4 w-4 shrink-0 transition-all duration-200 ${
                  isActive
                    ? "text-indigo-300 translate-x-0.5"
                    : "text-slate-600 opacity-0 group-hover:opacity-100"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Expanded Interactive Content Panel */}
      <div
        key={active.id}
        className="animate-fade-up rounded-2xl border border-slate-800 bg-slate-900/85 p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleBackStep}
              disabled={activeIndex === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed btn-press"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              disabled={activeIndex === WORKFLOW_STEPS.length - 1}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed btn-press"
            >
              Next
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="text-xs font-medium text-slate-400">
            Step {activeIndex + 1} of {WORKFLOW_STEPS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
              {active.badge}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white font-display">
              {active.title}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {active.description}
            </p>

            <ul className="space-y-2 pt-1">
              {active.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm text-slate-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-3">
              <Link
                href={active.primaryCta.href}
                target={active.primaryCta.external ? "_blank" : undefined}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/25 btn-press"
              >
                {active.primaryCta.label}
                {active.primaryCta.external ? (
                  <ExternalLink className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
              </Link>

              {active.secondaryCta && (
                <Link
                  href={active.secondaryCta.href}
                  target={active.secondaryCta.external ? "_blank" : undefined}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 btn-press"
                >
                  {active.secondaryCta.label}
                  {active.secondaryCta.external && <ExternalLink className="h-3.5 w-3.5" />}
                </Link>
              )}

              {active.id === "publish" && (
                <button
                  type="button"
                  onClick={copyDemoLink}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 btn-press"
                >
                  {copiedDemo ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied URL
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy Demo URL
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right: Structured Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-700/80 bg-slate-950/90 p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                  {active.id === "create" && <Layers className="h-4 w-4" />}
                  {active.id === "design" && <Sliders className="h-4 w-4" />}
                  {active.id === "publish" && <Globe className="h-4 w-4" />}
                  {active.id === "collect" && <Download className="h-4 w-4" />}
                  <span>{active.previewCard.header}</span>
                </div>
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <div className="space-y-2.5">
                {active.previewCard.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/70 px-3.5 py-2.5 text-xs"
                  >
                    <span className="text-slate-400">{row.label}</span>
                    <span className="font-semibold text-white text-right">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
