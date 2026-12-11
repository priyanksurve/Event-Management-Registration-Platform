import { NextResponse } from "next/server";
import { getCurrentOrganization } from "@/lib/auth";

export async function GET() {
  const org = await getCurrentOrganization();
  if (!org) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ organization: org });
}
