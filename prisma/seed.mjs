import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const sampleLandingConfig = {
  template: "modern-conference",
  theme: {
    primaryColor: "#4f46e5",
    accentColor: "#06b6d4",
    surfaceStyle: "light",
    fontFamily: "display",
    buttonStyle: "rounded",
  },
  hero: {
    headline: "TechFest 2027: Building Tomorrow's Systems",
    subheadline:
      "A full-day summit bringing together engineers, founders, and university builders for hands-on talks, architecture deep-dives, and live demos.",
    ctaText: "Reserve Your Free Pass",
    highlights: [
      "12+ industry speakers & live technical workshops",
      "Free entry with instant QR pass & certificate",
      "Networking lounge with hiring startups & mentors",
    ],
  },
  sections: [
    {
      id: "sec-about",
      type: "about",
      title: "About the Event",
      enabled: true,
      content: {
        body: "TechFest 2027 is our flagship annual developer gathering designed for students and early-career engineers. Expect practical sessions on distributed systems, applied AI, product engineering, and live project showcases—all completely free to attend.",
        highlights: [
          "Hands-on system design & full-stack clinics",
          "Lightning project demos from 20+ student teams",
          "Complimentary refreshments & developer swag kit",
        ],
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
            time: "09:30 AM – 10:15 AM",
            title: "Check-in & Opening Keynote",
            speaker: "Ananya Rao, CTO at Apex Tech",
            description: "Welcome notes, summit walkthrough, and engineering keynote.",
          },
          {
            id: "sch-2",
            time: "10:30 AM – 12:15 PM",
            title: "Designing Resilient APIs at Scale",
            speaker: "Rohan Verma, Staff Backend Architect",
            description: "Practical patterns for rate limiting, idempotency, and observability.",
          },
          {
            id: "sch-3",
            time: "01:30 PM – 03:30 PM",
            title: "Interactive Product & UI Craft Workshop",
            speaker: "Meera Nair, Design Systems Lead",
            description: "From wireframe to accessible, responsive production UI.",
          },
          {
            id: "sch-4",
            time: "04:00 PM – 05:30 PM",
            title: "Builder Showcase & Closing Mixer",
            speaker: "All Tracks",
            description: "Live community demos, Q&A panel, and open networking.",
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
        items: [
          {
            id: "spk-1",
            name: "Ananya Rao",
            role: "Chief Technology Officer, Apex Tech",
            bio: "Leads cloud platform engineering and mentors student developer communities across India.",
            photoUrl: "",
          },
          {
            id: "spk-2",
            name: "Rohan Verma",
            role: "Staff Architect, CloudScale",
            bio: "10+ years building high-throughput event pipelines and developer tooling.",
            photoUrl: "",
          },
          {
            id: "spk-3",
            name: "Meera Nair",
            role: "Design Systems Lead, StudioGrid",
            bio: "Focuses on accessible component architectures and interactive web experiences.",
            photoUrl: "",
          },
        ],
      },
    },
    {
      id: "sec-sponsors",
      type: "sponsors",
      title: "Sponsors & Partners",
      enabled: true,
      content: {
        items: [
          { id: "spn-1", name: "CloudScale Labs", tier: "Platinum", logoUrl: "", website: "https://example.com" },
          { id: "spn-2", name: "DevGuild Community", tier: "Gold", logoUrl: "", website: "https://example.com" },
          { id: "spn-3", name: "CampusCode", tier: "Community", logoUrl: "", website: "https://example.com" },
        ],
      },
    },
    {
      id: "sec-venue",
      type: "venue",
      title: "Venue Details",
      enabled: true,
      content: {
        address: "Main Auditorium, Innovation Hub, Bengaluru 560001",
        instructions: "Doors open at 9:00 AM. Please carry your QR ticket pass and a valid photo ID.",
        mapUrl: "https://maps.google.com/?q=Bengaluru",
      },
    },
    {
      id: "sec-faqs",
      type: "faqs",
      title: "Frequently Asked Questions",
      enabled: true,
      content: {
        items: [
          {
            id: "faq-1",
            question: "Is there any registration fee?",
            answer: "No! All ticket categories are 100% free, subject to seat availability.",
          },
          {
            id: "faq-2",
            question: "What should I bring to the venue?",
            answer: "Bring your downloaded QR pass (digital or printed) and a laptop if you want to join the workshop.",
          },
          {
            id: "faq-3",
            question: "Can students from any college attend?",
            answer: "Yes, select the Student Pass category when registering.",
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
        email: "events@apextech.org",
        phone: "+91 98765 43210",
        website: "https://apextech.org",
        note: "Reach out for accessibility requests, group passes, or sponsorship inquiries.",
      },
    },
  ],
};

const sampleFormSchema = [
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
  {
    id: "field_college",
    label: "College / Company",
    type: "short_text",
    required: true,
    placeholder: "Your institution or organization",
    options: [],
  },
  {
    id: "field_track",
    label: "Preferred Track",
    type: "dropdown",
    required: true,
    placeholder: "Select a track",
    options: ["Backend & Systems", "Frontend & UI", "Applied AI", "Product & Startups"],
  },
  {
    id: "field_experience",
    label: "Experience Level",
    type: "radio",
    required: false,
    options: ["Student / Beginner", "1-3 Years", "3+ Years"],
  },
];

async function main() {
  const existingOrg = await prisma.organization.findUnique({
    where: { email: "demo@apextech.org" },
  });

  if (existingOrg) {
    console.log("Seed data already exists.");
    return;
  }

  const passwordHash = await bcrypt.hash("DemoPass123!", 10);
  const org = await prisma.organization.create({
    data: {
      name: "Apex Tech Collective",
      email: "demo@apextech.org",
      phone: "+91 98765 43210",
      passwordHash,
      description:
        "A developer community and engineering collective hosting open-access tech conferences, hackathons, and hands-on workshops.",
      isActive: true,
    },
  });

  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 30);

  const regEndDate = new Date(eventDate);
  regEndDate.setDate(regEndDate.getDate() - 1);

  const event = await prisma.event.create({
    data: {
      organizationId: org.id,
      slug: "techfest-2027",
      title: "TechFest 2027",
      description:
        "Annual full-day technology summit featuring systems architecture talks, UI engineering workshops, and builder demos.",
      category: "Technology & Engineering",
      date: eventDate,
      startTime: "09:30",
      endTime: "17:30",
      mode: "OFFLINE",
      venue: "Main Auditorium, Innovation Hub, Bengaluru",
      organizerName: "Apex Tech Collective",
      contactEmail: "events@apextech.org",
      contactPhone: "+91 98765 43210",
      status: "PUBLISHED",
      registrationsClosed: false,
      maxCapacity: 300,
      regStartDate: new Date(Date.now() - 86400000 * 3),
      regEndDate,
      landingPageConfig: JSON.stringify(sampleLandingConfig),
      formSchema: JSON.stringify(sampleFormSchema),
    },
  });

  const studentCat = await prisma.ticketCategory.create({
    data: {
      eventId: event.id,
      name: "Student Pass",
      description: "Free pass for college & university students",
      capacity: 150,
      sortOrder: 0,
      isActive: true,
    },
  });

  const generalCat = await prisma.ticketCategory.create({
    data: {
      eventId: event.id,
      name: "General",
      description: "Open admission for developers and professionals",
      capacity: 120,
      sortOrder: 1,
      isActive: true,
    },
  });

  await prisma.ticketCategory.create({
    data: {
      eventId: event.id,
      name: "VIP",
      description: "Priority seating and speaker mixer access",
      capacity: 30,
      sortOrder: 2,
      isActive: true,
    },
  });

  const sampleParticipants = [
    {
      code: "REG-2026-A101B2",
      catId: studentCat.id,
      name: "Aarav Sharma",
      email: "aarav.sharma@example.com",
      phone: "+91 98111 22334",
      daysAgo: 3,
      data: {
        field_full_name: "Aarav Sharma",
        field_email: "aarav.sharma@example.com",
        field_phone: "+91 98111 22334",
        field_college: "RV College of Engineering",
        field_track: "Backend & Systems",
        field_experience: "Student / Beginner",
      },
    },
    {
      code: "REG-2026-C304D5",
      catId: generalCat.id,
      name: "Priya Menon",
      email: "priya.menon@example.com",
      phone: "+91 98222 33445",
      daysAgo: 1,
      data: {
        field_full_name: "Priya Menon",
        field_email: "priya.menon@example.com",
        field_phone: "+91 98222 33445",
        field_college: "FinStack Systems",
        field_track: "Frontend & UI",
        field_experience: "1-3 Years",
      },
    },
  ];

  for (const p of sampleParticipants) {
    await prisma.registration.create({
      data: {
        registrationCode: p.code,
        eventId: event.id,
        ticketCategoryId: p.catId,
        participantName: p.name,
        participantEmail: p.email,
        participantPhone: p.phone,
        formData: JSON.stringify(p.data),
        emailStatus: "LOGGED",
        createdAt: new Date(Date.now() - p.daysAgo * 86400000),
      },
    });
  }

  console.log("Seed completed: demo@apextech.org / DemoPass123! and /event/techfest-2027");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
