import { NextRequest, NextResponse } from "next/server";
import {
  checkRateLimit,
  normalizePhoneDigits,
  repairLookupSchema,
} from "@/lib/security";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`repair-lookup:${ip}`, 10, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = repairLookupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reference or digits" },
        { status: 400 }
      );
    }

    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "Repair tracking requires database configuration. Please contact the Thiruvalla showroom directly with your job reference.",
        },
        { status: 503 }
      );
    }

    const { data: job, error } = await admin
      .from("repair_jobs")
      .select(
        "id, job_reference, customer_phone, item_description, service_type, current_status, estimated_cost, estimated_completion_date, customer_approved, updated_at"
      )
      .eq("job_reference", parsed.data.job_reference.toUpperCase())
      .single();

    if (error || !job) {
      return NextResponse.json(
        { error: "No matching repair job found for the provided details." },
        { status: 404 }
      );
    }

    const digits = normalizePhoneDigits(job.customer_phone);
    if (!digits.endsWith(parsed.data.phone_last4)) {
      return NextResponse.json(
        { error: "No matching repair job found for the provided details." },
        { status: 404 }
      );
    }

    const { data: history } = await admin
      .from("repair_status_history")
      .select("id, status, public_note, created_at")
      .eq("repair_job_id", job.id)
      .order("created_at", { ascending: false });

    // Return ONLY sanitized non-PII tracking details
    return NextResponse.json({
      job_reference: job.job_reference,
      item_description: job.item_description,
      service_type: job.service_type,
      current_status: job.current_status,
      estimated_cost: job.estimated_cost,
      estimated_completion_date: job.estimated_completion_date,
      customer_approved: job.customer_approved,
      updated_at: job.updated_at,
      history: history || [],
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
