import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, serviceEnquirySchema } from "@/lib/security";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`service-enq:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const formData = await req.formData();
    const payload = {
      customer_name: String(formData.get("customer_name") || ""),
      customer_phone: String(formData.get("customer_phone") || ""),
      customer_email: String(formData.get("customer_email") || ""),
      service_type: String(formData.get("service_type") || ""),
      jewellery_type: String(formData.get("jewellery_type") || ""),
      issue_description: String(formData.get("issue_description") || ""),
      preferred_date: formData.get("preferred_date")
        ? String(formData.get("preferred_date"))
        : null,
      consent_given: formData.get("consent_given") === "true",
      honeypot: String(formData.get("honeypot") || ""),
    };

    const parsed = serviceEnquirySchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form fields" },
        { status: 400 }
      );
    }

    let imageStoragePath: string | null = null;
    const file = formData.get("image") as File | null;
    if (file && file.size > 0) {
      if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Image must be JPG, PNG, or WebP under 5MB." },
          { status: 400 }
        );
      }
      const admin = createAdminSupabase();
      if (admin) {
        const ext = file.type.split("/")[1] || "jpg";
        const path = `service/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const buf = Buffer.from(await file.arrayBuffer());
        const { error: uploadErr } = await admin.storage
          .from("customer-uploads")
          .upload(path, buf, { contentType: file.type, upsert: false });
        if (!uploadErr) {
          imageStoragePath = path;
        }
      }
    }

    const supabase = await createServerSupabase();
    if (supabase) {
      const { error } = await supabase.from("service_enquiries").insert({
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        service_type: parsed.data.service_type,
        jewellery_type: parsed.data.jewellery_type,
        issue_description: parsed.data.issue_description,
        image_storage_path: imageStoragePath,
        preferred_date: parsed.data.preferred_date || null,
        consent_given: true,
      });
      if (error) {
        return NextResponse.json(
          { error: "Failed to save service enquiry." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
