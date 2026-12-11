import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { orgUpdateSchema } from "@/lib/validators";

export async function GET() {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ organization: org });
}

export async function PATCH(req: Request) {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = orgUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const updated = await prisma.organization.update({
      where: { id: org.id },
      data: {
        name: parsed.data.name,
        phone: parsed.data.phone,
        logoUrl: parsed.data.logoUrl || null,
        description: parsed.data.description,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        logoUrl: true,
        description: true,
      },
    });

    return NextResponse.json({ organization: updated });
  } catch (err) {
    console.error("Update org error:", err);
    return NextResponse.json({ error: "Failed to update organization." }, { status: 500 });
  }
}
