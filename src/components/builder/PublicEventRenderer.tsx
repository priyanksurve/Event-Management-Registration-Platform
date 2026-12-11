"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Globe,
  Mail,
  Phone,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Users,
  ChevronDown,
} from "lucide-react";
import type {
  FaqItem,
  FormField,
  LandingPageConfig,
  LandingSection,
  ScheduleItem,
  SpeakerItem,
  SponsorItem,
  TicketCategoryDTO,
} from "@/lib/types";
import { formatDate, getYoutubeEmbedUrl } from "@/lib/utils";
import { DynamicRegistrationForm } from "@/components/form-builder/DynamicRegistrationForm";
import { Reveal } from "@/components/ui/Motion";

export interface PublicEventViewModel {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  mode: string;
  venue: string;
  meetingLink?: string | null;
  organizerName: string;
  contactEmail: string;
  contactPhone: string;
  bannerUrl?: string | null;
  logoUrl?: string | null;
  galleryImages?: string[];
  promoVideoUrl?: string | null;
  maxCapacity: number;
  totalRegistered: number;
  totalRemaining: number;
  registrationState: "OPEN" | "CLOSED" | "NOT_STARTED" | "ENDED" | "SOLD_OUT";
  organization?: {
    name: string;
    logoUrl?: string | null;
    description?: string | null;
  };
  landingPageConfig: LandingPageConfig;
  formSchema: FormField[];
  ticketCategories: TicketCategoryDTO[];
}

export function PublicEventRenderer({
  event,
  previewMode = false,
}: {
  event: PublicEventViewModel;
  previewMode?: boolean;
}) {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const cfg = event.landingPageConfig;
  const theme = cfg.theme;

  const fontClass =
    theme.fontFamily === "serif"
      ? "font-serif"
      : theme.fontFamily === "mono"
        ? "font-mono"
        : theme.fontFamily === "display"
          ? "font-display"
          : "font-sans";

  const buttonRadiusClass =
    theme.buttonStyle === "pill"
      ? "rounded-full"
      : theme.buttonStyle === "sharp"
        ? "rounded-none"
        : "rounded-xl";

  const isDarkSurface = theme.surfaceStyle === "dark";
  const pageBg =
    theme.surfaceStyle === "dark"
      ? "bg-aurora-dark text-slate-100"
      : theme.surfaceStyle === "slate"
        ? "bg-aurora-light text-slate-900"
        : "bg-white text-slate-900";

  const cardSurface = isDarkSurface
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  const mutedText = isDarkSurface ? "text-slate-400" : "text-slate-600";
  const embedUrl = getYoutubeEmbedUrl(event.promoVideoUrl);

  function renderSection(section: LandingSection, index: number) {
    if (!section.enabled) return null;

    if (section.type === "about") {
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
            <p className={`whitespace-pre-line leading-relaxed ${mutedText}`}>
              {section.content.body || event.description}
            </p>
            {section.content.highlights && section.content.highlights.length > 0 && (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {section.content.highlights.map((h, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2.5 rounded-xl p-3 border transition-transform duration-200 hover:-translate-y-0.5 ${
                      isDarkSurface
                        ? "bg-slate-800/70 border-slate-700"
                        : "bg-slate-50 border-slate-200/80"
                    }`}
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5"
                      style={{ color: theme.primaryColor }}
                    />
                    <span className="text-sm font-medium">{h}</span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      );
    }

    if (section.type === "schedule") {
      const items = (section.content.items || []) as ScheduleItem[];
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-5">{section.title}</h2>
            {items.length === 0 ? (
              <p className={`text-sm ${mutedText}`}>Schedule will be announced soon.</p>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={`flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-5 rounded-xl border p-4 transition-all duration-200 hover:translate-x-1 ${
                      isDarkSurface
                        ? "border-slate-800 bg-slate-950/60"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <div
                      className="shrink-0 text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-lg text-white w-fit"
                      style={{ backgroundColor: theme.primaryColor }}
                    >
                      {item.time}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base">{item.title}</h3>
                      {item.speaker && (
                        <p className="text-xs font-semibold mt-0.5" style={{ color: theme.accentColor }}>
                          {item.speaker}
                        </p>
                      )}
                      {item.description && (
                        <p className={`text-sm mt-1.5 ${mutedText}`}>{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      );
    }

    if (section.type === "speakers") {
      const items = (section.content.items || []) as SpeakerItem[];
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-5">{section.title}</h2>
            {items.length === 0 ? (
              <p className={`text-sm ${mutedText}`}>Speakers will be revealed soon.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {items.map((spk) => (
                  <div
                    key={spk.id}
                    className={`rounded-xl border p-4 flex items-start gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md ${
                      isDarkSurface
                        ? "border-slate-800 bg-slate-950/50"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    {spk.photoUrl ? (
                      <img
                        src={spk.photoUrl}
                        alt={spk.name}
                        className="h-14 w-14 rounded-full object-cover shrink-0 border border-slate-200"
                      />
                    ) : (
                      <div
                        className="h-14 w-14 rounded-full shrink-0 flex items-center justify-center text-white font-bold text-lg"
                        style={{ backgroundColor: theme.primaryColor }}
                      >
                        {spk.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="font-bold text-base">{spk.name}</h3>
                      <p className="text-xs font-medium" style={{ color: theme.accentColor }}>
                        {spk.role}
                      </p>
                      {spk.bio && <p className={`text-xs mt-1.5 ${mutedText}`}>{spk.bio}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      );
    }

    if (section.type === "sponsors") {
      const items = (section.content.items || []) as SponsorItem[];
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-5">{section.title}</h2>
            {items.length === 0 ? (
              <p className={`text-sm ${mutedText}`}>Partner announcements coming soon.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {items.map((spn) => (
                  <div
                    key={spn.id}
                    className={`rounded-xl border p-4 text-center flex flex-col items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.03] ${
                      isDarkSurface
                        ? "border-slate-800 bg-slate-950/50"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    {spn.logoUrl && (
                      <img
                        src={spn.logoUrl}
                        alt={spn.name}
                        className="h-12 w-auto object-contain"
                      />
                    )}
                    <p className="font-bold text-sm">{spn.name}</p>
                    {spn.tier && (
                      <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {spn.tier}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      );
    }

    if (section.type === "venue") {
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin
                  className="h-5 w-5 shrink-0 mt-0.5"
                  style={{ color: theme.primaryColor }}
                />
                <div>
                  <p className="font-semibold">{section.content.address || event.venue}</p>
                  {section.content.instructions && (
                    <p className={`text-sm mt-1 ${mutedText}`}>{section.content.instructions}</p>
                  )}
                </div>
              </div>
              {section.content.mapUrl && (
                <a
                  href={section.content.mapUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                  style={{ color: theme.primaryColor }}
                >
                  Open Directions / Map
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </section>
        </Reveal>
      );
    }

    if (section.type === "faqs") {
      const items = (section.content.items || []) as FaqItem[];
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-5">{section.title}</h2>
            <div className="space-y-3">
              {items.map((faq) => {
                const isOpen = openFaqId === null || openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`rounded-xl border overflow-hidden transition-colors ${
                      isDarkSurface
                        ? "border-slate-800 bg-slate-950/50"
                        : "border-slate-200 bg-slate-50/70"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenFaqId(openFaqId === faq.id ? "" : faq.id)
                      }
                      className="w-full flex items-center justify-between gap-3 p-4 text-left font-semibold text-sm sm:text-base"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    <div
                      className={`grid transition-all duration-300 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className={`px-4 pb-4 text-sm ${mutedText}`}>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>
      );
    }

    if (section.type === "contact") {
      return (
        <Reveal key={section.id} delay={index * 60} immediate={previewMode}>
          <section className={`rounded-2xl border p-6 sm:p-8 hover-lift ${cardSurface}`}>
            <h2 className="text-2xl font-bold mb-4">{section.title}</h2>
            {section.content.note && (
              <p className={`text-sm mb-4 ${mutedText}`}>{section.content.note}</p>
            )}
            <div className="flex flex-wrap gap-4 text-sm">
              {(section.content.email || event.contactEmail) && (
                <span className="inline-flex items-center gap-2 font-medium">
                  <Mail className="h-4 w-4" style={{ color: theme.primaryColor }} />
                  {section.content.email || event.contactEmail}
                </span>
              )}
              {(section.content.phone || event.contactPhone) && (
                <span className="inline-flex items-center gap-2 font-medium">
                  <Phone className="h-4 w-4" style={{ color: theme.primaryColor }} />
                  {section.content.phone || event.contactPhone}
                </span>
              )}
              {section.content.website && (
                <a
                  href={section.content.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:underline"
                  style={{ color: theme.primaryColor }}
                >
                  <Globe className="h-4 w-4" />
                  {section.content.website}
                </a>
              )}
            </div>
          </section>
        </Reveal>
      );
    }

    return null;
  }

  // Hero varies cleanly by template
  const isCampus = cfg.template === "campus-fest";
  const isMinimal = cfg.template === "minimal-editorial";

  return (
    <div className={`min-h-screen ${pageBg} ${fontClass}`}>
      {/* Hero */}
      <header
        className={
          isMinimal
            ? `border-b ${isDarkSurface ? "border-slate-800" : "border-slate-200"}`
            : "relative overflow-hidden text-white bg-[length:200%_200%] animate-gradient-x"
        }
        style={
          isMinimal
            ? undefined
            : {
                backgroundImage: isCampus
                  ? `linear-gradient(125deg, ${theme.primaryColor} 0%, ${theme.accentColor} 50%, ${theme.primaryColor} 100%)`
                  : `linear-gradient(125deg, #070b19 0%, ${theme.primaryColor} 50%, ${theme.accentColor} 100%)`,
              }
        }
      >
        {event.bannerUrl && !isMinimal && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{ backgroundImage: `url(${event.bannerUrl})` }}
          />
        )}

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 animate-fade-up">
          {!previewMode && (
            <div className="mb-6">
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  isMinimal
                    ? "border border-slate-200 bg-white/80 text-slate-700 hover:bg-slate-100"
                    : "border border-white/20 bg-black/20 text-white hover:bg-black/35 backdrop-blur-xs"
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to EventForge
              </Link>
            </div>
          )}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                {event.logoUrl && (
                  <img
                    src={event.logoUrl}
                    alt={event.title}
                    className="h-11 w-11 rounded-xl object-cover bg-white p-0.5 shadow"
                  />
                )}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    isMinimal
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      : "bg-white/15 text-white backdrop-blur-xs border border-white/20"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {event.category} • Hosted by {event.organization?.name || event.organizerName}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                {cfg.hero.headline || event.title}
              </h1>

              <p
                className={`text-base sm:text-lg leading-relaxed ${
                  isMinimal ? mutedText : "text-white/90"
                }`}
              >
                {cfg.hero.subheadline || event.description}
              </p>

              {cfg.hero.highlights && cfg.hero.highlights.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {cfg.hero.highlights.map((item, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                        isMinimal
                          ? "bg-slate-100 text-slate-800 border border-slate-200"
                          : "bg-black/25 text-white border border-white/15"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {item}
                    </span>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <a
                  href="#register-box"
                  style={isMinimal ? { backgroundColor: theme.primaryColor } : undefined}
                  className={`inline-flex items-center gap-2 px-6 py-3 text-sm font-bold shadow-lg transition-transform hover:-translate-y-0.5 ${buttonRadiusClass} ${
                    isMinimal
                      ? "text-white"
                      : "bg-white text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {cfg.hero.ctaText || "Register Free"}
                </a>
              </div>
            </div>

            {event.bannerUrl && (
              <div className="lg:w-[400px] shrink-0 animate-float-slow">
                <img
                  src={event.bannerUrl}
                  alt={event.title}
                  className="w-full h-56 sm:h-64 object-cover rounded-2xl shadow-2xl border border-white/20 transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
            )}
          </div>

          {/* Info strip */}
          <div
            className={`mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl p-4 ${
              isMinimal
                ? "bg-slate-50 border border-slate-200 text-slate-800"
                : "bg-black/25 backdrop-blur-md border border-white/15 text-white"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <Calendar className="h-4 w-4 shrink-0 opacity-80" />
              <div>
                <p className="opacity-70 text-[11px]">Date</p>
                <p className="font-semibold">{formatDate(event.date)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <Clock className="h-4 w-4 shrink-0 opacity-80" />
              <div>
                <p className="opacity-70 text-[11px]">Time</p>
                <p className="font-semibold">
                  {event.startTime} – {event.endTime}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <MapPin className="h-4 w-4 shrink-0 opacity-80" />
              <div className="min-w-0">
                <p className="opacity-70 text-[11px]">{event.mode}</p>
                <p className="font-semibold truncate">{event.venue}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm">
              <Users className="h-4 w-4 shrink-0 opacity-80" />
              <div>
                <p className="opacity-70 text-[11px]">Availability</p>
                <p className="font-semibold">{event.totalRemaining} seats left</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Sections + Video + Gallery */}
        <div className="lg:col-span-7 space-y-6">
          {embedUrl && (
            <div className={`rounded-2xl border p-4 sm:p-6 ${cardSurface}`}>
              <h2 className="text-lg font-bold mb-3">Event Preview Video</h2>
              <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
                <iframe
                  src={embedUrl}
                  title="Event Promotional Video"
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {cfg.sections.map((section, idx) => renderSection(section, idx))}

          {event.galleryImages && event.galleryImages.length > 0 && (
            <section className={`rounded-2xl border p-6 sm:p-8 ${cardSurface}`}>
              <h2 className="text-2xl font-bold mb-4">Event Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {event.galleryImages.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Gallery ${i + 1}`}
                    className="h-32 w-full object-cover rounded-xl border border-slate-200/50"
                  />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Right: Registration Box */}
        <aside id="register-box" className="lg:col-span-5 lg:sticky lg:top-6 animate-fade-up animate-delay-150">
          <div className="rounded-2xl border border-slate-200 bg-white text-slate-900 p-6 shadow-xl transition-shadow duration-300 hover:shadow-2xl">
            <div className="mb-5 border-b border-slate-100 pb-4">
              <span className="inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-bold">
                FREE ENTRY
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                Register for {event.title}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Complete the form below to receive your instant confirmation & QR pass.
              </p>
            </div>

            <DynamicRegistrationForm
              slug={event.slug}
              formSchema={event.formSchema}
              ticketCategories={event.ticketCategories}
              registrationState={event.registrationState}
              totalRemaining={event.totalRemaining}
              primaryColor={theme.primaryColor}
              buttonRadiusClass={buttonRadiusClass}
              previewMode={previewMode}
            />
          </div>
        </aside>
      </main>

      <footer
        className={`border-t py-6 text-center text-xs ${
          isDarkSurface
            ? "border-slate-800 text-slate-500"
            : "border-slate-200 text-slate-500"
        }`}
      >
        Organized by <span className="font-semibold">{event.organizerName}</span> • Powered by
        EventForge
      </footer>
    </div>
  );
}
