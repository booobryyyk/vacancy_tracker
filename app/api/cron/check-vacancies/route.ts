import { NextResponse } from "next/server";

import { isValidCronRequest } from "@/server/services/auth.service";
import { checkActiveVacancies } from "@/server/services/vacancy-checker.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isValidCronRequest(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await checkActiveVacancies();

  return NextResponse.json(result);
}
