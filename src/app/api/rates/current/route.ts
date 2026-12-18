import { NextResponse } from "next/server";
import {
  getApprovedRateHistory,
  getCentralPublishedRateBundle,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const [bundle, history] = await Promise.all([
    getCentralPublishedRateBundle(),
    getApprovedRateHistory(730),
  ]);

  return NextResponse.json(
    { bundle, history },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    }
  );
}
