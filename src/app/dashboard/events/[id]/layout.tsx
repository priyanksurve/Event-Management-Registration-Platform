import { notFound, redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { EventWorkspaceNav } from "@/components/dashboard/EventWorkspaceNav";

export const dynamic = "force-dynamic";

export default async function EventWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { id: string };
}) {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: org.id },
    select: {
      id: true,
      slug: true,
      title: true,
      status: true,
      registrationsClosed: true,
      takedownReason: true,
    },
  });

  if (!event) {
    notFound();
  }

  return (
    <div>
      <EventWorkspaceNav event={event} />
      {children}
    </div>
  );
}
