import "server-only";

import { vacancyRepository } from "@/server/repositories/vacancy.repository";
import { checkVacancyAvailability } from "@/server/services/vacancy-parser.service";
import {
  markVacancyClosedByCompany,
  updateVacancyAfterSuccessfulCheck,
} from "@/server/services/vacancy.service";

export type VacancyCheckResult = {
  totalActive: number;
  selected: number;
  checked: number;
  closed: number;
  skipped: number;
  durationMs: number;
  batchSize: number;
  concurrency: number;
  notifications: {
    sent: number;
    failed: { vacancyId: string; reason: string }[];
  };
  errors: { vacancyId: string; message: string }[];
};

const DEFAULT_BATCH_SIZE = 100;
const DEFAULT_CONCURRENCY = 5;
const MAX_BATCH_SIZE = 200;
const MAX_CONCURRENCY = 10;

function readPositiveIntegerEnv(name: string, fallback: number, max: number) {
  const value = Number(process.env[name]);

  if (!Number.isInteger(value) || value <= 0) {
    return fallback;
  }

  return Math.min(value, max);
}

async function runWithConcurrency<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>,
) {
  let nextIndex = 0;
  const workerCount = Math.min(concurrency, items.length);

  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (nextIndex < items.length) {
        const item = items[nextIndex];
        nextIndex += 1;

        if (item) {
          await worker(item);
        }
      }
    }),
  );
}

export async function checkActiveVacancies(): Promise<VacancyCheckResult> {
  const startedAt = Date.now();
  const batchSize = readPositiveIntegerEnv(
    "VACANCY_CHECK_BATCH_SIZE",
    DEFAULT_BATCH_SIZE,
    MAX_BATCH_SIZE,
  );
  const concurrency = readPositiveIntegerEnv(
    "VACANCY_CHECK_CONCURRENCY",
    DEFAULT_CONCURRENCY,
    MAX_CONCURRENCY,
  );
  const [totalActive, vacancies] = await Promise.all([
    vacancyRepository.countCheckable(),
    vacancyRepository.findCheckable(batchSize),
  ]);
  const result: VacancyCheckResult = {
    totalActive,
    selected: vacancies.length,
    checked: 0,
    closed: 0,
    skipped: Math.max(totalActive - vacancies.length, 0),
    durationMs: 0,
    batchSize,
    concurrency,
    notifications: {
      sent: 0,
      failed: [],
    },
    errors: [],
  };

  await runWithConcurrency(vacancies, concurrency, async (vacancy) => {
    try {
      const availability = await checkVacancyAvailability(vacancy.url);
      result.checked += 1;

      if (availability.unavailable) {
        const closedResult = await markVacancyClosedByCompany(
          vacancy,
          availability.reason,
          availability.metadata,
        );
        result.closed += 1;

        if (closedResult.telegram.sent) {
          result.notifications.sent += 1;
        } else {
          result.notifications.failed.push({
            vacancyId: vacancy.id,
            reason: closedResult.telegram.reason,
          });
        }
      } else {
        await updateVacancyAfterSuccessfulCheck(vacancy, availability.metadata);
      }
    } catch (error) {
      result.errors.push({
        vacancyId: vacancy.id,
        message: error instanceof Error ? error.message : "Unknown checker error",
      });
    }
  });

  result.durationMs = Date.now() - startedAt;

  return result;
}
