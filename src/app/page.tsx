import Link from "next/link";
import {
  Sparkles,
  Palette,
  ClipboardList,
  Ticket,
  QrCode,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
  BarChart3,
} from "lucide-react";
import { Reveal } from "@/components/ui/Motion";
import { WorkflowShowcase } from "@/components/home/WorkflowShowcase";
import { getCurrentOrganization } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const org = await getCurrentOrganization();

  const features = [
    {
      icon: Palette,
      title: "No-Code Landing Page Builder",
      desc: "Choose templates, customize colors & fonts, drag-and-drop sections, and preview live across mobile, tablet, and desktop.",
      href: org ? "/dashboard" : "/signup",
    },
    {
      icon: ClipboardList,
      title: "Dynamic Registration Forms",
      desc: "Collect any participant fields with custom options, validation rules, and file uploads—rendered automatically on your event page.",
      href: org ? "/dashboard" : "/signup",
    },
    {
      icon: Ticket,
      title: "Free Ticket Categories & Limits",
      desc: "Set up General, Student Pass, or VIP categories with per-category quotas, event caps, and registration windows.",
      href: "/event/techfest-2027",
    },
    {
      icon: QrCode,
      title: "Instant QR Passes & Emails",
      desc: "Participants receive unique registration IDs, confirmation emails, and downloadable QR ticket passes.",
      href: "/event/techfest-2027/confirmation/REG-2026-A101B2",
    },
    {
      icon: ShieldCheck,
      title: "Multi-Tenant Isolation & Admin",
      desc: "Each organization manages only its own events and participants, plus a platform admin moderation console.",
      href: "/admin/login",
    },
    {
      icon: BarChart3,
      title: "Real-Time Analytics & CSV Export",
      desc: "Track daily signups, filter attendees by ticket category or date, inspect submissions, and export clean CSVs in one click.",
      href: org ? "/dashboard" : "/login",
    },
  ];

  return (
    <div className="min-h-screen bg-aurora-dark text-white relative overflow-hidden">
      {/* Subtle Grid + Ambient Animated Color Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-grid-pattern opacity-60" />
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-[26rem] w-[26rem] rounded-full bg-indigo-500/25 blur-3xl animate-orb-a" />
        <div className="absolute top-1/4 -right-24 h-[28rem] w-[28rem] rounded-full bg-cyan-400/20 blur-3xl animate-orb-b" />
        <div
          className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-fuchsia-500/20 blur-3xl animate-orb-a"
          style={{ animationDelay: "5s" }}
        />
      </div>

      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-30 animate-fade-in">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg group">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </span>
            <span>EventForge</span>
          </Link>

          <nav className="flex items-center gap-3 text-sm">
            <Link
              href="/event/techfest-2027"
              className="hidden sm:inline-flex items-center gap-1 text-slate-300 hover:text-white px-3 py-1.5 transition-colors"
            >
              Demo Event
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/admin/login"
              className="hidden sm:inline-block text-slate-400 hover:text-white px-3 py-1.5 transition-colors"
            >
              Admin
            </Link>
            {org ? (
              <Link
                href="/dashboard"
                className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 btn-press shadow-md shadow-indigo-600/25"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl border border-slate-700 px-4 py-2 font-medium text-slate-200 hover:bg-slate-900 btn-press"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500 btn-press shadow-md shadow-indigo-600/25"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-3xl space-y-6">
          <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Free Event Management &amp; Registration Platform
          </span>

          <h1 className="animate-fade-up animate-delay-75 text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight font-display">
            Launch stunning event pages and{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-violet-400 bg-[length:200%_200%] bg-clip-text text-transparent animate-gradient-x">
              manage registrations
            </span>{" "}
            in minutes.
          </h1>

          <p className="animate-fade-up animate-delay-150 text-lg text-slate-300 leading-relaxed">
            Sign up as an organization, build custom no-code landing pages, design
            dynamic registration forms, manage free ticket capacities, and export
            attendee data with zero friction.
          </p>

          <div className="animate-fade-up animate-delay-225 flex flex-wrap gap-3 pt-2">
            <Link
              href={org ? "/dashboard/events/new" : "/signup"}
              className="group inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 btn-press"
            >
              {org ? "Create a New Event" : "Create Organization Account"}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/event/techfest-2027"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 hover:border-slate-600 btn-press"
            >
              Explore Seeded Public Event
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Interactive 4-Step Workflow Showcase */}
        <WorkflowShowcase />

        {/* Staggered Interactive Feature Cards */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <Reveal key={f.title} delay={idx * 75}>
                <Link
                  href={f.href}
                  className="group block h-full rounded-2xl border border-slate-800 bg-slate-900/70 p-6 space-y-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/50 hover:bg-slate-900 hover:shadow-xl hover:shadow-indigo-950/50"
                >
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-base font-bold text-white group-hover:text-indigo-200 transition-colors flex items-center justify-between gap-2">
                    <span>{f.title}</span>
                    <ArrowRight className="h-4 w-4 opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 text-indigo-400" />
                  </h2>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </main>
    </div>
  );
}
