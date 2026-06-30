import { Prisma } from "@prisma/client";

import { prisma } from "@/server/prisma";

export const statusHistoryRepository = {
  create(data: Prisma.VacancyStatusHistoryCreateInput) {
    return prisma.vacancyStatusHistory.create({ data });
  },

  listForVacancy(vacancyId: string) {
    return prisma.vacancyStatusHistory.findMany({
      where: { vacancyId },
      orderBy: { createdAt: "desc" },
    });
  },
};
