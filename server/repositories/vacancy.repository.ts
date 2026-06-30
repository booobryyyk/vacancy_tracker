import { Prisma, VacancySource, VacancyStatus } from "@prisma/client";

import { prisma } from "@/server/prisma";

const checkableStatuses: VacancyStatus[] = [
  VacancyStatus.APPLIED,
  VacancyStatus.INTERVIEW,
  VacancyStatus.TEST_TASK,
];

export type VacancyListFilters = {
  source?: VacancySource;
  status?: VacancyStatus;
  company?: string;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  cursor?: string;
};

export const vacancyRepository = {
  list(filters: VacancyListFilters = {}) {
    return prisma.vacancy.findMany({
      where: {
        source: filters.source,
        status: filters.status,
        company: filters.company
          ? {
              contains: filters.company,
              mode: "insensitive",
            }
          : undefined,
        appliedAt:
          filters.dateFrom || filters.dateTo
            ? {
                gte: filters.dateFrom,
                lt: filters.dateTo,
              }
            : undefined,
      },
      orderBy: [{ appliedAt: "desc" }, { createdAt: "desc" }, { id: "desc" }],
      take: filters.limit,
      cursor: filters.cursor ? { id: filters.cursor } : undefined,
      skip: filters.cursor ? 1 : 0,
    });
  },

  findById(id: string) {
    return prisma.vacancy.findUnique({
      where: { id },
    });
  },

  create(data: Prisma.VacancyCreateInput) {
    return prisma.vacancy.create({ data });
  },

  update(id: string, data: Prisma.VacancyUpdateInput) {
    return prisma.vacancy.update({
      where: { id },
      data,
    });
  },

  findCheckable(limit?: number) {
    return prisma.vacancy.findMany({
      where: {
        status: {
          in: checkableStatuses,
        },
      },
      orderBy: [{ lastCheckedAt: { sort: "asc", nulls: "first" } }, { createdAt: "asc" }],
      take: limit,
    });
  },

  countCheckable() {
    return prisma.vacancy.count({
      where: {
        status: {
          in: checkableStatuses,
        },
      },
    });
  },

  findClosedByCompanyBetween(start: Date, end: Date) {
    return prisma.vacancy.findMany({
      where: {
        status: VacancyStatus.CLOSED_BY_COMPANY,
        closedDetectedAt: {
          gte: start,
          lt: end,
        },
      },
      orderBy: [{ closedDetectedAt: "asc" }, { updatedAt: "asc" }],
    });
  },
};
