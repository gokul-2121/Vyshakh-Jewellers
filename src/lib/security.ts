import { z } from "zod";

// In-memory rate limiter for serverless/Node routes (sliding window)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  identifier: string,
  maxRequests = 5,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = rateLimitMap.get(identifier);

  if (!entry || now > entry.resetAt) {
    const resetAt = now + windowMs;
    rateLimitMap.set(identifier, { count: 1, resetAt });
    return { allowed: true, remaining: maxRequests - 1, resetAt };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count += 1;
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
}

export const phoneRegex = /^[+]?[\d\s\-()]{8,20}$/;

export const productEnquirySchema = z.object({
  product_id: z.string().uuid().optional().nullable(),
  product_code: z.string().max(50).optional().nullable(),
  product_name: z.string().max(160).optional().nullable(),
  customer_name: z.string().trim().min(2, "Please enter your name").max(100),
  customer_phone: z.string().trim().regex(phoneRegex, "Please enter a valid phone number"),
  customer_email: z.string().trim().email("Invalid email").optional().or(z.literal("")),
  preferred_contact: z.enum(["whatsapp", "phone", "email"]).default("whatsapp"),
  message: z.string().trim().max(2000).optional().default(""),
  consent_given: z.literal(true, {
    errorMap: () => ({ message: "Please consent to our privacy policy to submit." }),
  }),
  honeypot: z.string().max(0, "Spam detected").optional().default(""),
});

export const serviceEnquirySchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  customer_phone: z.string().trim().regex(phoneRegex, "Valid phone number required"),
  customer_email: z.string().trim().email().optional().or(z.literal("")),
  service_type: z.string().trim().min(2).max(100),
  jewellery_type: z.string().trim().min(2).max(100),
  issue_description: z.string().trim().min(10, "Please describe the issue or request").max(2000),
  preferred_date: z.string().optional().nullable(),
  consent_given: z.literal(true),
  honeypot: z.string().max(0).optional().default(""),
});

export const customDesignSchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  customer_phone: z.string().trim().regex(phoneRegex, "Valid phone number required"),
  customer_email: z.string().trim().email().optional().or(z.literal("")),
  jewellery_type: z.string().trim().min(2).max(100),
  preferred_metal: z.enum(["gold", "silver"]),
  preferred_purity: z.string().trim().min(2).max(50),
  estimated_budget: z.string().trim().max(100).optional().default(""),
  design_description: z.string().trim().min(10).max(2500),
  preferred_contact: z.enum(["whatsapp", "phone", "email"]).default("whatsapp"),
  consent_given: z.literal(true),
  honeypot: z.string().max(0).optional().default(""),
});

export const appointmentSchema = z.object({
  customer_name: z.string().trim().min(2).max(100),
  customer_phone: z.string().trim().regex(phoneRegex, "Valid phone number required"),
  customer_email: z.string().trim().email().optional().or(z.literal("")),
  appointment_type: z.enum([
    "showroom_visit",
    "bridal_consultation",
    "custom_design",
    "repair_assessment",
    "old_gold_exchange",
  ]),
  preferred_date: z.string().min(8, "Preferred date is required"),
  preferred_time_slot: z.string().min(2).max(60),
  notes: z.string().trim().max(1500).optional().default(""),
  consent_given: z.literal(true),
  honeypot: z.string().max(0).optional().default(""),
});

export const repairLookupSchema = z.object({
  job_reference: z.string().trim().min(4).max(30),
  phone_last4: z.string().trim().regex(/^\d{4}$/, "Enter the last 4 digits of your registered mobile number"),
});

export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string
): string {
  const cleanNum = whatsappNumber.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanNum}?text=${encodeURIComponent(message)}`;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}
