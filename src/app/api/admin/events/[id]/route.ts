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
  const action = body.action === "RESTORE" ? "RESTORE" : "TAKEDOWN";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";

  const updated = await prisma.event.update({
    where: { id: context.params.id },
    data:
      action === "TAKEDOWN"
        ? {
            status: "TAKEN_DOWN",
            takedownReason: reason || "Removed by platform administrator",
          }
        : {
            status: "DRAFT",
            takedownReason: null,
          },
    select: { id: true, title: true, status: true, takedownReason: true },
  });

  return NextResponse.json({ event: updated });
}
