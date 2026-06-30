import { VacancySource, VacancyStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { serializeVacancyCardData } from "@/components/vacancies/vacancy-card-data";
import { isAuthenticated } from "@/server/services/auth.service";
import { listVacanciesPage } from "@/server/services/vacancy.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseStatus(value: string | null) {
  return Object.values(VacancyStatus).includes(value as VacancyStatus)
    ? (value as VacancyStatus)
    : undefined;
}

function parseSource(value: string | null) {
  return Object.values(VacancySource).includes(value as VacancySource)
    ? (value as VacancySource)
    : undefined;
}

function parseDate(value: string | null) {
  if (!value) {
    return undefined;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

function nextUtcDay(date?: Date) {
  if (!date) {
    return undefined;
  }

  return new Date(date.getTime() + 24 * 60 * 60 * 1000);
}

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const dateTo = nextUtcDay(parseDate(searchParams.get("dateTo")));
  const page = await listVacanciesPage({
    status: parseStatus(searchParams.get("status")),
    source: parseSource(searchParams.get("source")),
    company: searchParams.get("company")?.trim() || undefined,
    dateFrom: parseDate(searchParams.get("dateFrom")),
    dateTo,
    cursor: searchParams.get("cursor") || undefined,
  });

  return NextResponse.json({
    vacancies: page.vacancies.map(serializeVacancyCardData),
    nextCursor: page.nextCursor,
  });
}
