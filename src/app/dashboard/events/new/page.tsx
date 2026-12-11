import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentOrganization } from "@/lib/auth";
import { EventWizard } from "@/components/dashboard/EventWizard";

export default async function NewEventPage() {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="max-w-3xl mx-auto space-y-2">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Create a New Event</h1>
        <p className="text-sm text-slate-500 mt-1">
          Follow the 4 quick steps below, then customize your landing page and registration form.
        </p>
      </div>

      <EventWizard
        defaultOrganizerName={org.name}
        defaultEmail={org.email}
        defaultPhone={org.phone}
      />
    </div>
  );
}
