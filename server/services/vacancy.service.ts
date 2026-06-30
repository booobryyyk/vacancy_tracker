import "server-only";

import { VacancySource, VacancyStatus, type Vacancy } from "@prisma/client";

import { statusHistoryRepository } from "@/server/repositories/status-history.repository";
import {
  vacancyRepository,
  type VacancyListFilters,
} from "@/server/repositories/vacancy.repository";
import {
  detectVacancySource,
  fetchVacancyMetadata,
  type ParsedVacancy,
} from "@/server/services/vacancy-parser.service";
import {
  sendVacancyClosedNotification,
  type TelegramSendResult,
} from "@/server/services/telegram.service";

export type CreateVacancyInput = {
  url: string;
  title?: string;
  company?: string;
  techStack?: string;
  appliedAt?: Date;
  notes?: string;
};

export type UpdateVacancyInput = {
  url: string;
  source?: VacancySource;
  title?: string;
  company?: string;
  techStack?: string;
  appliedAt: Date;
  status: VacancyStatus;
  notes?: string;
};

export const VACANCIES_PAGE_SIZE = 15;

function optionalText(value?: string) {
  const cleaned = value?.trim();

  return cleaned ? cleaned : undefined;
}

export function statusLabel(status: VacancyStatus) {
  const labels: Record<VacancyStatus, string> = {
    APPLIED: "Applied",
    INTERVIEW: "Interview",
    TEST_TASK: "Test task",
    OFFER: "Offer",
    REJECTED: "Rejected",
    CLOSED_BY_COMPANY: "Closed by company",
    ARCHIVED: "Archived",
  };

  return labels[status];
}

export function sourceLabel(source: VacancySource) {
  const labels: Record<VacancySource, string> = {
    DOU: "DOU",
    DJINNI: "Djinni",
    OTHER: "Other",
  };

  return labels[source];
}

export function listVacancies(filters: VacancyListFilters) {
  return vacancyRepository.list(filters);
}

export async function listVacanciesPage(
  filters: VacancyListFilters,
  pageSize = VACANCIES_PAGE_SIZE,
) {
  const vacancies = await vacancyRepository.list({
    ...filters,
    limit: pageSize + 1,
  });
  const pageVacancies = vacancies.slice(0, pageSize);
  const nextCursor =
    vacancies.length > pageSize ? pageVacancies[pageVacancies.length - 1]?.id ?? null : null;

  return {
    vacancies: pageVacancies,
    nextCursor,
  };
}

export function listLatestVacancies(limit = 5) {
  return vacancyRepository.list({ limit });
}

export async function getVacancy(id: string) {
  return vacancyRepository.findById(id);
}

export async function getVacancyWithHistory(id: string) {
  const [vacancy, history] = await Promise.all([
    vacancyRepository.findById(id),
    statusHistoryRepository.listForVacancy(id),
  ]);

  return { vacancy, history };
}

export async function createVacancy(input: CreateVacancyInput) {
  const source = detectVacancySource(input.url);
  const metadata = await fetchVacancyMetadata(input.url);
  const vacancy = await vacancyRepository.create({
    url: input.url,
    source,
    title: optionalText(input.title) ?? metadata.title,
    company: optionalText(input.company) ?? metadata.company,
    techStack: optionalText(input.techStack) ?? metadata.techStack,
    appliedAt: input.appliedAt ?? new Date(),
    notes: optionalText(input.notes),
    status: VacancyStatus.APPLIED,
  });

  await statusHistoryRepository.create({
    vacancy: { connect: { id: vacancy.id } },
    fromStatus: null,
    toStatus: VacancyStatus.APPLIED,
    changedBy: "manual",
    reason: "Vacancy created",
  });

  return vacancy;
}

export async function updateVacancy(id: string, input: UpdateVacancyInput) {
  const existing = await vacancyRepository.findById(id);

  if (!existing) {
    throw new Error("Vacancy not found");
  }

  const nextStatus = input.status;
  const statusChanged = existing.status !== nextStatus;
  const closedDetectedAt =
    nextStatus === VacancyStatus.CLOSED_BY_COMPANY
      ? existing.closedDetectedAt ?? new Date()
      : null;

  const vacancy = await vacancyRepository.update(id, {
    url: input.url,
    source: input.source ?? detectVacancySource(input.url),
    title: optionalText(input.title),
    company: optionalText(input.company),
    techStack: optionalText(input.techStack),
    appliedAt: input.appliedAt,
    status: nextStatus,
    notes: optionalText(input.notes),
    closedDetectedAt,
  });

  if (statusChanged) {
    await statusHistoryRepository.create({
      vacancy: { connect: { id } },
      fromStatus: existing.status,
      toStatus: nextStatus,
      changedBy: "manual",
      reason: "Status changed manually",
    });
  }

  return vacancy;
}

export async function markVacancyClosedByCompany(
  vacancy: Vacancy,
  reason?: string,
  metadata?: ParsedVacancy,
): Promise<{ vacancy: Vacancy; telegram: TelegramSendResult }> {
  if (vacancy.status === VacancyStatus.CLOSED_BY_COMPANY) {
    return {
      vacancy,
      telegram: { sent: false, reason: "Vacancy was already closed" },
    };
  }

  const updatedVacancy = await vacancyRepository.update(vacancy.id, {
    status: VacancyStatus.CLOSED_BY_COMPANY,
    title: vacancy.title ?? metadata?.title,
    company: vacancy.company ?? metadata?.company,
    techStack: vacancy.techStack ?? metadata?.techStack,
    lastCheckedAt: new Date(),
    closedDetectedAt: new Date(),
  });

  await statusHistoryRepository.create({
    vacancy: { connect: { id: vacancy.id } },
    fromStatus: vacancy.status,
    toStatus: VacancyStatus.CLOSED_BY_COMPANY,
    changedBy: "system",
    reason: reason ?? "Vacancy page is unavailable",
  });

  const telegram = await sendVacancyClosedNotification(updatedVacancy, reason);

  return { vacancy: updatedVacancy, telegram };
}

export async function updateVacancyLastChecked(id: string) {
  return vacancyRepository.update(id, {
    lastCheckedAt: new Date(),
  });
}

export async function updateVacancyAfterSuccessfulCheck(
  vacancy: Vacancy,
  metadata?: ParsedVacancy,
) {
  return vacancyRepository.update(vacancy.id, {
    title: vacancy.title ?? metadata?.title,
    company: vacancy.company ?? metadata?.company,
    techStack: vacancy.techStack ?? metadata?.techStack,
    lastCheckedAt: new Date(),
  });
}
