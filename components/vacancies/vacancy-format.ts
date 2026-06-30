import type { VacancySource, VacancyStatus } from "@prisma/client";

export const vacancyStatusLabels: Record<VacancyStatus, string> = {
  APPLIED: "Applied",
  INTERVIEW: "Interview",
  TEST_TASK: "Test task",
  OFFER: "Offer",
  REJECTED: "Rejected",
  CLOSED_BY_COMPANY: "Closed by company",
  ARCHIVED: "Archived",
};

export const vacancySourceLabels: Record<VacancySource, string> = {
  DOU: "DOU",
  DJINNI: "Djinni",
  OTHER: "Other",
};

function toDate(value?: Date | string | null) {
  if (!value) {
    return undefined;
  }

  const date = value instanceof Date ? value : new Date(value);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

export function formatDate(value?: Date | string | null) {
  const date = toDate(value);

  if (!date) {
    return "Not set";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(value?: Date | string | null) {
  const date = toDate(value);

  if (!date) {
    return "Never";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateInput(value?: Date | null) {
  if (!value) {
    return new Date().toISOString().slice(0, 10);
  }

  return value.toISOString().slice(0, 10);
}

export function statusBadgeVariant(status: VacancyStatus) {
  if (status === "OFFER") {
    return "success" as const;
  }

  if (status === "CLOSED_BY_COMPANY" || status === "REJECTED") {
    return "destructive" as const;
  }

  if (status === "INTERVIEW" || status === "TEST_TASK") {
    return "warning" as const;
  }

  if (status === "ARCHIVED") {
    return "muted" as const;
  }

  return "default" as const;
}
