import { notFound, redirect } from "next/navigation";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createDefaultFormSchema,
  safeJsonParse,
  type FormField,
} from "@/lib/types";
import { FormBuilder } from "@/components/form-builder/FormBuilder";

export const dynamic = "force-dynamic";

export default async function EventFormBuilderPage({
  params,
}: {
  params: { id: string };
}) {
  const org = await getCurrentOrganization();
  if (!org) redirect("/login");

  const event = await prisma.event.findFirst({
    where: { id: params.id, organizationId: org.id },
    select: { id: true, formSchema: true },
  });

  if (!event) notFound();

  const initialSchema = safeJsonParse<FormField[]>(
    event.formSchema,
    createDefaultFormSchema()
  );

  return <FormBuilder eventId={event.id} initialSchema={initialSchema} />;
}
