import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, productEnquirySchema } from "@/lib/security";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`product-enq:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = productEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabase();
    if (supabase) {
      const { error } = await supabase.from("product_enquiries").insert({
        product_id: parsed.data.product_id || null,
        product_code: parsed.data.product_code || null,
        product_name: parsed.data.product_name || null,
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        preferred_contact: parsed.data.preferred_contact,
        message: parsed.data.message || null,
        consent_given: true,
      });
      if (error) {
        return NextResponse.json(
          { error: "Could not save enquiry. Please contact us via WhatsApp." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
