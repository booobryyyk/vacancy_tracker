import type { VacancySource, VacancyStatus } from "@prisma/client";

export type VacancyCardData = {
  id: string;
  url: string;
  source: VacancySource;
  status: VacancyStatus;
  title: string | null;
  company: string | null;
  techStack: string | null;
  notes: string | null;
  appliedAt: Date | string;
  lastCheckedAt: Date | string | null;
};

export type SerializedVacancyCardData = Omit<
  VacancyCardData,
  "appliedAt" | "lastCheckedAt"
> & {
  appliedAt: string;
  lastCheckedAt: string | null;
};

export function serializeVacancyCardData(vacancy: VacancyCardData): SerializedVacancyCardData {
  return {
    id: vacancy.id,
    url: vacancy.url,
    source: vacancy.source,
    status: vacancy.status,
    title: vacancy.title,
    company: vacancy.company,
    techStack: vacancy.techStack,
    notes: vacancy.notes,
    appliedAt:
      vacancy.appliedAt instanceof Date ? vacancy.appliedAt.toISOString() : vacancy.appliedAt,
    lastCheckedAt:
      vacancy.lastCheckedAt instanceof Date
        ? vacancy.lastCheckedAt.toISOString()
        : vacancy.lastCheckedAt,
  };
}
