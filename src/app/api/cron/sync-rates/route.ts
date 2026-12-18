import { NextRequest, NextResponse } from "next/server";
import { executeMetalRateSync } from "@/lib/rates/sync-service";

export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");

  if (!cronSecret || token !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = await executeMetalRateSync({ triggerType: "cron" });
  return NextResponse.json(summary, { status: summary.ok ? 200 : 502 });
}
