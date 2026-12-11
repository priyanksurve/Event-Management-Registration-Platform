import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  context: { params: { id: string } }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const isActive = Boolean(body.isActive);

  const updated = await prisma.organization.update({
    where: { id: context.params.id },
    data: { isActive },
    select: { id: true, name: true, isActive: true },
  });

  return NextResponse.json({ organization: updated });
}
