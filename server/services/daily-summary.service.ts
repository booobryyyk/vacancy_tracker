import "server-only";

import { vacancyRepository } from "@/server/repositories/vacancy.repository";
import { sendDailyClosedSummary } from "@/server/services/telegram.service";

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function formatUtcDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function sendDailySummary(date = new Date()) {
  const start = startOfUtcDay(date);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  const vacancies = await vacancyRepository.findClosedByCompanyBetween(start, end);
  const telegramResult = await sendDailyClosedSummary(vacancies, formatUtcDate(start));

  return {
    date: formatUtcDate(start),
    count: vacancies.length,
    telegram: telegramResult,
  };
}
