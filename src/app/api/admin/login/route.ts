import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    const expectedEmail = (
      process.env.ADMIN_EMAIL || "admin@eventforge.local"
    ).toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || "AdminPassword123!";

    if (email !== expectedEmail || password !== expectedPassword) {
      return NextResponse.json(
        { error: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const token = await signAdminToken(expectedEmail);
    const response = NextResponse.json({ admin: { email: expectedEmail } });
    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
