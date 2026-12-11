import { z } from "zod";
import type { FormField } from "./types";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Organization name must be at least 2 characters").max(120),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(7, "Phone number must be at least 7 digits")
    .max(25, "Phone number is too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
  logoUrl: z.string().trim().optional().or(z.literal("")),
  description: z
    .string()
    .trim()
    .min(10, "Please describe your organization (min 10 characters)")
    .max(1000),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const orgUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(25),
  logoUrl: z.string().trim().optional().nullable(),
  description: z.string().trim().min(10).max(1000),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(3, "Event name must be at least 3 characters").max(140),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(5000),
  category: z.string().trim().min(2, "Select or enter a category").max(80),
  date: z.string().min(1, "Event date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  mode: z.enum(["OFFLINE", "ONLINE", "HYBRID"]).default("OFFLINE"),
  venue: z.string().trim().min(2, "Venue or location is required").max(300),
  meetingLink: z.string().trim().optional().nullable(),
  organizerName: z.string().trim().min(2, "Organizer name is required").max(120),
  contactEmail: z.string().trim().email("Valid contact email is required"),
  contactPhone: z.string().trim().min(7, "Valid contact phone is required").max(25),
  bannerUrl: z.string().trim().optional().nullable(),
  logoUrl: z.string().trim().optional().nullable(),
  galleryImages: z.array(z.string()).optional(),
  promoVideoUrl: z.string().trim().optional().nullable(),
  maxCapacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(100000).default(200),
  regStartDate: z.string().optional().nullable(),
  regEndDate: z.string().optional().nullable(),
  ticketCategories: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Ticket name is required").max(80),
        description: z.string().trim().max(300).optional().nullable(),
        capacity: z.coerce.number().int().min(1, "Capacity must be >= 1").max(100000),
        isActive: z.boolean().optional().default(true),
      })
    )
    .optional(),
});

export const ticketCategoryInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Ticket category name is required").max(80),
  description: z.string().trim().max(300).optional().nullable(),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1").max(100000),
  isActive: z.boolean().default(true),
});

const PHONE_REGEX = /^[+]?[\d\s\-().]{7,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateDynamicSubmission(
  schema: FormField[],
  submitted: Record<string, unknown>
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const field of schema) {
    const rawValue = submitted[field.id];
    const isEmpty =
      rawValue === undefined ||
      rawValue === null ||
      (typeof rawValue === "string" && rawValue.trim() === "") ||
      (Array.isArray(rawValue) && rawValue.length === 0);

    if (field.required && isEmpty) {
      errors[field.id] = `${field.label} is required`;
      continue;
    }

    if (isEmpty) continue;

    if (field.type === "email") {
      const str = String(rawValue).trim();
      if (!EMAIL_REGEX.test(str)) {
        errors[field.id] = `Enter a valid email for ${field.label}`;
      }
    } else if (field.type === "phone") {
      const str = String(rawValue).trim();
      if (!PHONE_REGEX.test(str)) {
        errors[field.id] = `Enter a valid phone number for ${field.label}`;
      }
    } else if (field.type === "number") {
      const num = Number(rawValue);
      if (Number.isNaN(num)) {
        errors[field.id] = `${field.label} must be a valid number`;
      } else {
        if (field.validation?.min !== undefined && num < field.validation.min) {
          errors[field.id] = `${field.label} must be at least ${field.validation.min}`;
        }
        if (field.validation?.max !== undefined && num > field.validation.max) {
          errors[field.id] = `${field.label} must be at most ${field.validation.max}`;
        }
      }
    } else if (field.type === "short_text" || field.type === "long_text") {
      const str = String(rawValue).trim();
      if (field.validation?.minLength !== undefined && str.length < field.validation.minLength) {
        errors[field.id] = `${field.label} must be at least ${field.validation.minLength} characters`;
      }
      if (field.validation?.maxLength !== undefined && str.length > field.validation.maxLength) {
        errors[field.id] = `${field.label} must be at most ${field.validation.maxLength} characters`;
      }
    } else if (field.type === "dropdown" || field.type === "radio") {
      const str = String(rawValue);
      if (field.options && field.options.length > 0 && !field.options.includes(str)) {
        errors[field.id] = `Select a valid option for ${field.label}`;
      }
    } else if (field.type === "checkbox") {
      if (Array.isArray(rawValue) && field.options && field.options.length > 0) {
        const invalid = rawValue.some((item) => !field.options!.includes(String(item)));
        if (invalid) {
          errors[field.id] = `Invalid selection in ${field.label}`;
        }
      }
    }
  }

  return errors;
}
