import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, customDesignSchema } from "@/lib/security";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { createServerSupabase } from "@/lib/supabase/server";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`custom-design:${ip}`, 5, 15 * 60 * 1000);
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
      jewellery_type: String(formData.get("jewellery_type") || ""),
      preferred_metal: String(formData.get("preferred_metal") || "gold"),
      preferred_purity: String(formData.get("preferred_purity") || "22K (916)"),
      estimated_budget: String(formData.get("estimated_budget") || ""),
      design_description: String(formData.get("design_description") || ""),
      preferred_contact: String(formData.get("preferred_contact") || "whatsapp"),
      consent_given: formData.get("consent_given") === "true",
      honeypot: String(formData.get("honeypot") || ""),
    };

    const parsed = customDesignSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form fields" },
        { status: 400 }
      );
    }

    const uploadedPaths: string[] = [];
    const file = formData.get("reference_image") as File | null;
    if (file && file.size > 0) {
      if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Reference image must be JPG, PNG, or WebP under 5MB." },
          { status: 400 }
        );
      }
      const admin = createAdminSupabase();
      if (admin) {
        const ext = file.type.split("/")[1] || "jpg";
        const path = `custom/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const buf = Buffer.from(await file.arrayBuffer());
        const { error: uploadErr } = await admin.storage
          .from("customer-uploads")
          .upload(path, buf, { contentType: file.type, upsert: false });
        if (!uploadErr) uploadedPaths.push(path);
      }
    }

    const supabase = await createServerSupabase();
    if (supabase) {
      const { error } = await supabase.from("custom_design_requests").insert({
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        jewellery_type: parsed.data.jewellery_type,
        preferred_metal: parsed.data.preferred_metal,
        preferred_purity: parsed.data.preferred_purity,
        estimated_budget: parsed.data.estimated_budget || null,
        design_description: parsed.data.design_description,
        reference_image_paths: uploadedPaths,
        preferred_contact: parsed.data.preferred_contact,
        consent_given: true,
      });
      if (error) {
        return NextResponse.json(
          { error: "Could not save custom design request." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
