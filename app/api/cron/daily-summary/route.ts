import { NextResponse } from "next/server";

import { isValidCronRequest } from "@/server/services/auth.service";
import { sendDailySummary } from "@/server/services/daily-summary.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isValidCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await sendDailySummary();

  return NextResponse.json(result);
}
