import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { ORG_COOKIE_NAME, signOrgToken } from "@/lib/auth";
import { signupSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password, logoUrl, description } = parsed.data;

    const existing = await prisma.organization.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An organization with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const org = await prisma.organization.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        logoUrl: logoUrl || null,
        description,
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

    const token = await signOrgToken({ orgId: org.id, email: org.email });
    const response = NextResponse.json({ organization: org }, { status: 201 });
    response.cookies.set(ORG_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Failed to register organization." }, { status: 500 });
  }
}
