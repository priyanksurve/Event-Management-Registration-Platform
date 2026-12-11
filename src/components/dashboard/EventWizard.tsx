"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { FileUpload } from "@/components/ui/FileUpload";
import { useToast } from "@/components/ui/ToastProvider";

interface TicketDraft {
  name: string;
  description: string;
  capacity: number;
}

const CATEGORIES = [
  "Technology & Engineering",
  "Workshop & Bootcamp",
  "Hackathon",
  "Business & Startups",
  "Design & Creative",
  "Cultural & Campus Fest",
  "Community Meetup",
  "Other",
];

export function EventWizard({
  defaultOrganizerName,
  defaultEmail,
  defaultPhone,
}: {
  defaultOrganizerName: string;
  defaultEmail: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Basics & Schedule
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("17:00");

  // Step 2: Location & Organizer
  const [mode, setMode] = useState<"OFFLINE" | "ONLINE" | "HYBRID">("OFFLINE");
  const [venue, setVenue] = useState("");
  const [meetingLink, setMeetingLink] = useState("");
  const [organizerName, setOrganizerName] = useState(defaultOrganizerName);
  const [contactEmail, setContactEmail] = useState(defaultEmail);
  const [contactPhone, setContactPhone] = useState(defaultPhone);

  // Step 3: Media & Bonus Gallery/Video
  const [bannerUrl, setBannerUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [promoVideoUrl, setPromoVideoUrl] = useState("");

  // Step 4: Capacity & Tickets
  const [maxCapacity, setMaxCapacity] = useState(200);
  const [regStartDate, setRegStartDate] = useState("");
  const [regEndDate, setRegEndDate] = useState("");
  const [tickets, setTickets] = useState<TicketDraft[]>([
    { name: "General Admission", description: "Free entry for all attendees", capacity: 150 },
    { name: "Student Pass", description: "Free pass for students", capacity: 50 },
  ]);

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (title.trim().length < 3) return "Event name must be at least 3 characters.";
      if (description.trim().length < 10) return "Description must be at least 10 characters.";
      if (!date) return "Please pick the event date.";
      if (!startTime || !endTime) return "Please specify start and end times.";
    }
    if (current === 2) {
      if (venue.trim().length < 2) return "Venue or location details are required.";
      if (organizerName.trim().length < 2) return "Organizer name is required.";
      if (!contactEmail.includes("@")) return "Valid contact email is required.";
      if (contactPhone.trim().length < 7) return "Valid contact phone is required.";
    }
    if (current === 4) {
      if (maxCapacity < 1) return "Maximum capacity must be at least 1.";
      if (tickets.length === 0) return "Add at least one ticket category.";
      if (tickets.some((t) => !t.name.trim() || t.capacity < 1)) {
        return "Each ticket category needs a name and capacity of at least 1.";
      }
    }
    return null;
  }

  function nextStep() {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((s) => Math.min(4, s + 1));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const err = validateStep(4);
    if (err) {
      setError(err);
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || undefined,
          category,
          description,
          date,
          startTime,
          endTime,
          mode,
          venue,
          meetingLink: meetingLink || null,
          organizerName,
          contactEmail,
          contactPhone,
          bannerUrl: bannerUrl || null,
          logoUrl: logoUrl || null,
          galleryImages,
          promoVideoUrl: promoVideoUrl || null,
          maxCapacity,
          regStartDate: regStartDate || null,
          regEndDate: regEndDate || null,
          ticketCategories: tickets,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not create event.");
      } else {
        toast("Event created! Customize your landing page next.", "success");
        router.push(`/dashboard/events/${json.event.id}/builder`);
      }
    } catch {
      setError("Network error creating event.");
    } finally {
      setSubmitting(false);
    }
  }

  const steps = [
    { num: 1, title: "Basic Details" },
    { num: 2, title: "Venue & Contact" },
    { num: 3, title: "Media & Gallery" },
    { num: 4, title: "Tickets & Limits" },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      {/* Stepper */}
      <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {steps.map((s) => {
          const done = step > s.num;
          const active = step === s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) setStep(s.num);
              }}
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                active
                  ? "border-indigo-600 bg-indigo-50 text-indigo-900"
                  : done
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                    : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? "bg-indigo-600 text-white"
                    : done
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" /> : s.num}
              </span>
              <span className="text-xs font-semibold truncate">{s.title}</span>
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6"
      >
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {step === 1 && (
          <div key="step-1" className="space-y-4 animate-fade-up">
            <h2 className="text-lg font-bold text-slate-900">1. Event Basics & Timing</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Event Name *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. TechFest 2027"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Custom URL Slug (optional)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what participants will learn, build, or experience..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Event Date *
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Start Time *
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    End Time *
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div key="step-2" className="space-y-4 animate-fade-up">
            <h2 className="text-lg font-bold text-slate-900">2. Venue & Contact Info</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Event Mode *
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(["OFFLINE", "ONLINE", "HYBRID"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      mode === m
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {m === "OFFLINE" ? "In-Person" : m === "ONLINE" ? "Online" : "Hybrid"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {mode === "ONLINE" ? "Platform / Hosting Details *" : "Venue Address / Location *"}
              </label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder={
                  mode === "ONLINE"
                    ? "Zoom / YouTube Live / Google Meet"
                    : "Main Auditorium, Bengaluru"
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            {(mode === "ONLINE" || mode === "HYBRID") && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Meeting / Stream Link (optional)
                </label>
                <input
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Organizer Name *
                </label>
                <input
                  type="text"
                  value={organizerName}
                  onChange={(e) => setOrganizerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact Email *
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Contact Phone *
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div key="step-3" className="space-y-5 animate-fade-up">
            <h2 className="text-lg font-bold text-slate-900">3. Event Media & Gallery</h2>
            <FileUpload
              label="Event Banner Image"
              value={bannerUrl}
              onChange={setBannerUrl}
              previewClassName="h-28 w-48 object-cover rounded-xl"
              helperText="Recommended 16:9 landscape banner (max 5MB)"
            />
            <FileUpload
              label="Event Logo / Badge"
              value={logoUrl}
              onChange={setLogoUrl}
              previewClassName="h-20 w-20 object-cover rounded-xl"
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Promotional Video Link (Bonus — YouTube or Vimeo)
              </label>
              <input
                type="url"
                value={promoVideoUrl}
                onChange={(e) => setPromoVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Additional Gallery Images (Bonus)
              </label>
              <div className="flex flex-wrap gap-3">
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="relative">
                    <img
                      src={img}
                      alt={`Gallery ${idx + 1}`}
                      className="h-20 w-28 object-cover rounded-lg border border-slate-200"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute -top-2 -right-2 rounded-full bg-slate-900 text-white p-1"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
              <FileUpload
                value=""
                onChange={(url) => {
                  if (url) setGalleryImages((prev) => [...prev, url]);
                }}
                helperText="Upload multiple photos to showcase on your event page"
              />
            </div>
          </div>
        )}

        {step === 4 && (
          <div key="step-4" className="space-y-5 animate-fade-up">
            <h2 className="text-lg font-bold text-slate-900">
              4. Free Ticket Categories & Registration Window
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Max Event Capacity *
                </label>
                <input
                  type="number"
                  min={1}
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Registration Start (optional)
                </label>
                <input
                  type="datetime-local"
                  value={regStartDate}
                  onChange={(e) => setRegStartDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Registration End (optional)
                </label>
                <input
                  type="datetime-local"
                  value={regEndDate}
                  onChange={(e) => setRegEndDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800">
                  Free Ticket Categories
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTickets((prev) => [
                      ...prev,
                      { name: "", description: "", capacity: 50 },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Category
                </button>
              </div>

              {tickets.map((t, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      value={t.name}
                      onChange={(e) =>
                        setTickets((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, name: e.target.value } : item
                          )
                        )
                      }
                      placeholder="e.g. VIP, Student Pass"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={t.description}
                      onChange={(e) =>
                        setTickets((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, description: e.target.value } : item
                          )
                        )
                      }
                      placeholder="Who is this pass for?"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      Seats *
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={t.capacity}
                      onChange={(e) =>
                        setTickets((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, capacity: Number(e.target.value) } : item
                          )
                        )
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={tickets.length <= 1}
                      onClick={() =>
                        setTickets((prev) => prev.filter((_, i) => i !== idx))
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
        )}

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Next Step
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Creating Event..." : "Create Event & Open Builder"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
