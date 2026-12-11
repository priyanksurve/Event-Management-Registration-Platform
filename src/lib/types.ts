export type LandingTemplateId =
  | "modern-conference"
  | "campus-fest"
  | "minimal-editorial";

export type LandingSectionType =
  | "about"
  | "schedule"
  | "speakers"
  | "sponsors"
  | "venue"
  | "faqs"
  | "contact";

export interface ScheduleItem {
  id: string;
  time: string;
  title: string;
  speaker?: string;
  description?: string;
}

export interface SpeakerItem {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string;
}

export interface SponsorItem {
  id: string;
  name: string;
  tier?: string;
  logoUrl?: string;
  website?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface LandingSection {
  id: string;
  type: LandingSectionType;
  title: string;
  enabled: boolean;
  content: {
    body?: string;
    highlights?: string[];
    items?: Array<ScheduleItem | SpeakerItem | SponsorItem | FaqItem>;
    address?: string;
    instructions?: string;
    mapUrl?: string;
    email?: string;
    phone?: string;
    website?: string;
    note?: string;
  };
}

export interface LandingPageConfig {
  template: LandingTemplateId;
  theme: {
    primaryColor: string;
    accentColor: string;
    surfaceStyle: "light" | "slate" | "dark";
    fontFamily: "sans" | "display" | "serif" | "mono";
    buttonStyle: "rounded" | "pill" | "sharp";
  };
  hero: {
    headline: string;
    subheadline: string;
    ctaText: string;
    highlights: string[];
  };
  sections: LandingSection[];
}

export type FormFieldType =
  | "short_text"
  | "long_text"
  | "email"
  | "phone"
  | "number"
  | "dropdown"
  | "radio"
  | "checkbox"
  | "date"
  | "file";

export interface FormFieldValidation {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
}

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  placeholder?: string;
  helpText?: string;
  options?: string[];
  validation?: FormFieldValidation;
}

export interface TicketCategoryDTO {
  id: string;
  name: string;
  description?: string | null;
  capacity: number;
  sortOrder: number;
  isActive: boolean;
  registeredCount?: number;
  remaining?: number;
}

export function createDefaultLandingConfig(event: {
  title: string;
  description: string;
  venue: string;
  contactEmail: string;
  contactPhone: string;
}): LandingPageConfig {
  return {
    template: "modern-conference",
    theme: {
      primaryColor: "#4f46e5",
      accentColor: "#06b6d4",
      surfaceStyle: "light",
      fontFamily: "display",
      buttonStyle: "rounded",
    },
    hero: {
      headline: event.title || "Untitled Event",
      subheadline:
        event.description ||
        "Join us for an unforgettable experience. Reserve your free pass below.",
      ctaText: "Register Now",
      highlights: [
        "100% Free Registration",
        "Instant Confirmation & QR Pass",
      ],
    },
    sections: [
      {
        id: "sec-about",
        type: "about",
        title: "About the Event",
        enabled: true,
        content: {
          body: event.description || "",
          highlights: ["Open to all registered attendees", "Live Q&A and networking"],
        },
      },
      {
        id: "sec-schedule",
        type: "schedule",
        title: "Event Schedule",
        enabled: true,
        content: {
          items: [
            {
              id: "sch-1",
              time: "10:00 AM",
              title: "Opening Session",
              speaker: "Organizer Team",
              description: "Check-in and welcome remarks.",
            },
          ],
        },
      },
      {
        id: "sec-speakers",
        type: "speakers",
        title: "Speakers & Guests",
        enabled: true,
        content: {
          items: [],
        },
      },
      {
        id: "sec-sponsors",
        type: "sponsors",
        title: "Sponsors",
        enabled: false,
        content: {
          items: [],
        },
      },
      {
        id: "sec-venue",
        type: "venue",
        title: "Venue Details",
        enabled: true,
        content: {
          address: event.venue || "Venue TBA",
          instructions: "Please bring your registration confirmation pass.",
          mapUrl: "",
        },
      },
      {
        id: "sec-faqs",
        type: "faqs",
        title: "FAQs",
        enabled: true,
        content: {
          items: [
            {
              id: "faq-1",
              question: "Is this event free to attend?",
              answer: "Yes, all ticket categories are completely free.",
            },
          ],
        },
      },
      {
        id: "sec-contact",
        type: "contact",
        title: "Contact Information",
        enabled: true,
        content: {
          email: event.contactEmail || "",
          phone: event.contactPhone || "",
          website: "",
          note: "Reach out to the organizer team with any questions.",
        },
      },
    ],
  };
}

export function createDefaultFormSchema(): FormField[] {
  return [
    {
      id: "field_full_name",
      label: "Full Name",
      type: "short_text",
      required: true,
      placeholder: "Enter your full name",
      options: [],
      validation: { minLength: 2, maxLength: 100 },
    },
    {
      id: "field_email",
      label: "Email Address",
      type: "email",
      required: true,
      placeholder: "you@example.com",
      options: [],
    },
    {
      id: "field_phone",
      label: "Phone Number",
      type: "phone",
      required: true,
      placeholder: "+91 98765 43210",
      options: [],
    },
  ];
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
