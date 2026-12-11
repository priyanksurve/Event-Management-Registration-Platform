import crypto from "crypto";
import { prisma } from "./prisma";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export async function generateUniqueSlug(title: string, excludeEventId?: string): Promise<string> {
  const base = slugify(title) || "event";
  let candidate = base;
  let counter = 1;

  while (true) {
    const existing = await prisma.event.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing || existing.id === excludeEventId) {
      return candidate;
    }
    counter += 1;
    candidate = `${base}-${counter}`;
  }
}

export function generateRegistrationCode(): string {
  const year = new Date().getFullYear();
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `REG-${year}-${rand}`;
}
