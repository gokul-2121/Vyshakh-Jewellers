import { NextRequest, NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabase();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { action, payload } = body;

    switch (action) {
      case "publish_rate": {
        const { error } = await supabase.from("metal_rates").insert({
          rate_date: payload.rate_date || new Date().toISOString().split("T")[0],
          gold_24k_per_gram: Number(payload.gold_24k_per_gram),
          gold_22k_per_gram: Number(payload.gold_22k_per_gram),
          gold_18k_per_gram: payload.gold_18k_per_gram
            ? Number(payload.gold_18k_per_gram)
            : null,
          silver_per_gram: Number(payload.silver_per_gram),
          silver_per_kg: Number(payload.silver_per_kg),
          rate_source: "store_manual",
          notes: payload.notes || "Published via Admin Dashboard",
          is_demo: false,
          is_published: true,
          published_by: profile.id,
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "update_calculator": {
        const { error } = await supabase
          .from("calculator_settings")
          .update({
            gst_percentage: Number(payload.gst_percentage),
            making_gst_percentage: Number(payload.making_gst_percentage),
            default_gold_making_pct: Number(payload.default_gold_making_pct),
            default_silver_making_pct: Number(payload.default_silver_making_pct),
            disclaimer_text: payload.disclaimer_text,
          })
          .eq("id", 1);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "upsert_product": {
        const slug = String(payload.name)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
        const { error } = await supabase.from("products").upsert({
          id: payload.id || undefined,
          product_code: payload.product_code,
          name: payload.name,
          slug: payload.slug || slug,
          metal_type: payload.metal_type,
          purity: payload.purity,
          approx_weight_grams: payload.approx_weight_grams
            ? Number(payload.approx_weight_grams)
            : null,
          description: payload.description,
          availability_status: payload.availability_status || "in_stock",
          is_featured: Boolean(payload.is_featured),
          is_published: Boolean(payload.is_published),
          price_visible: Boolean(payload.price_visible),
          confirmed_price: payload.confirmed_price
            ? Number(payload.confirmed_price)
            : null,
          is_demo: Boolean(payload.is_demo),
        });
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "create_repair_job": {
        const { data: job, error } = await supabase
          .from("repair_jobs")
          .insert({
            job_reference: String(payload.job_reference).toUpperCase(),
            customer_name: payload.customer_name,
            customer_phone: payload.customer_phone,
            item_description: payload.item_description,
            service_type: payload.service_type,
            current_status: "received",
            estimated_cost: payload.estimated_cost
              ? Number(payload.estimated_cost)
              : null,
            created_by: profile.id,
          })
          .select("id")
          .single();
        if (error || !job) {
          return NextResponse.json(
            { error: error?.message || "Failed to create job" },
            { status: 400 }
          );
        }
        await supabase.from("repair_status_history").insert({
          repair_job_id: job.id,
          status: "received",
          public_note: "Ornament received at Thiruvalla showroom.",
          updated_by: profile.id,
        });
        return NextResponse.json({ success: true });
      }

      case "update_repair_status": {
        const { error } = await supabase
          .from("repair_jobs")
          .update({
            current_status: payload.current_status,
            estimated_cost: payload.estimated_cost
              ? Number(payload.estimated_cost)
              : undefined,
            customer_approved:
              typeof payload.customer_approved === "boolean"
                ? payload.customer_approved
                : undefined,
          })
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        await supabase.from("repair_status_history").insert({
          repair_job_id: payload.id,
          status: payload.current_status,
          public_note: payload.public_note || null,
          updated_by: profile.id,
        });
        return NextResponse.json({ success: true });
      }

      case "update_enquiry": {
        const table =
          payload.table === "service_enquiries"
            ? "service_enquiries"
            : payload.table === "custom_design_requests"
            ? "custom_design_requests"
            : "product_enquiries";
        const { error } = await supabase
          .from(table)
          .update({
            status: payload.status,
            private_notes: payload.private_notes,
          })
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "update_appointment": {
        const { error } = await supabase
          .from("appointments")
          .update({
            status: payload.status,
            private_notes: payload.private_notes,
          })
          .eq("id", payload.id);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      case "update_business_settings": {
        const { error } = await supabase
          .from("business_settings")
          .update({
            opening_hours_mon_sat: payload.opening_hours_mon_sat,
            sunday_hours: payload.sunday_hours,
            sunday_hours_confirmed: Boolean(payload.sunday_hours_confirmed),
            years_experience_confirmed: Boolean(payload.years_experience_confirmed),
            certifications_verified: Boolean(payload.certifications_verified),
            free_assessment_confirmed: Boolean(payload.free_assessment_confirmed),
            whatsapp_confirmed: Boolean(payload.whatsapp_confirmed),
            landline: payload.landline,
            mobile: payload.mobile,
            email: payload.email,
            seo_title: payload.seo_title,
            seo_description: payload.seo_description,
          })
          .eq("id", 1);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
