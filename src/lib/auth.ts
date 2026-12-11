import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const ORG_COOKIE_NAME = "ef_org_session";
export const ADMIN_COOKIE_NAME = "ef_admin_session";

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "eventforge-local-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface OrgSessionPayload {
  role: "org";
  orgId: string;
  email: string;
}

export interface AdminSessionPayload {
  role: "admin";
  email: string;
}

export async function signOrgToken(payload: Omit<OrgSessionPayload, "role">) {
  return new SignJWT({ ...payload, role: "org" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function signAdminToken(email: string) {
  return new SignJWT({ email, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(getJwtSecret());
}

export async function verifyOrgToken(token: string): Promise<OrgSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.role !== "org" || typeof payload.orgId !== "string") {
      return null;
    }
    return {
      role: "org",
      orgId: payload.orgId,
      email: String(payload.email || ""),
    };
  } catch {
    return null;
  }
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (payload.role !== "admin" || typeof payload.email !== "string") {
      return null;
    }
    return {
      role: "admin",
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export async function getCurrentOrganization() {
  const cookieStore = cookies();
  const token = cookieStore.get(ORG_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifyOrgToken(token);
  if (!session) return null;

  const org = await prisma.organization.findUnique({
    where: { id: session.orgId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      logoUrl: true,
      description: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!org || !org.isActive) return null;
  return org;
}

export async function getCurrentAdmin() {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
