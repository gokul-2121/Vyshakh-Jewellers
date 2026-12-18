import { NextRequest, NextResponse } from "next/server";
import { appointmentSchema, checkRateLimit } from "@/lib/security";
import { createServerSupabase } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`appt:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many booking requests. Please wait before trying again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = appointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details" },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabase();
    if (supabase) {
      const { error } = await supabase.from("appointments").insert({
        customer_name: parsed.data.customer_name,
        customer_phone: parsed.data.customer_phone,
        customer_email: parsed.data.customer_email || null,
        appointment_type: parsed.data.appointment_type,
        preferred_date: parsed.data.preferred_date,
        preferred_time_slot: parsed.data.preferred_time_slot,
        notes: parsed.data.notes || null,
        consent_given: true,
      });
      if (error) {
        return NextResponse.json(
          { error: "Unable to book appointment right now." },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
