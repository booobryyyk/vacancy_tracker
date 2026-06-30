-- CreateEnum
CREATE TYPE "VacancySource" AS ENUM ('DOU', 'DJINNI', 'OTHER');

-- CreateEnum
CREATE TYPE "VacancyStatus" AS ENUM ('APPLIED', 'INTERVIEW', 'TEST_TASK', 'OFFER', 'REJECTED', 'CLOSED_BY_COMPANY', 'ARCHIVED');

-- CreateTable
CREATE TABLE "Vacancy" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "source" "VacancySource" NOT NULL,
    "title" TEXT,
    "company" TEXT,
    "techStack" TEXT,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "VacancyStatus" NOT NULL DEFAULT 'APPLIED',
    "notes" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "closedDetectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Vacancy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VacancyStatusHistory" (
    "id" TEXT NOT NULL,
    "vacancyId" TEXT NOT NULL,
    "fromStatus" "VacancyStatus",
    "toStatus" "VacancyStatus" NOT NULL,
    "reason" TEXT,
    "changedBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VacancyStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Vacancy_url_key" ON "Vacancy"("url");

-- CreateIndex
CREATE INDEX "Vacancy_source_idx" ON "Vacancy"("source");

-- CreateIndex
CREATE INDEX "Vacancy_status_idx" ON "Vacancy"("status");

-- CreateIndex
CREATE INDEX "Vacancy_appliedAt_idx" ON "Vacancy"("appliedAt");

-- CreateIndex
CREATE INDEX "Vacancy_closedDetectedAt_idx" ON "Vacancy"("closedDetectedAt");

-- CreateIndex
CREATE INDEX "VacancyStatusHistory_vacancyId_idx" ON "VacancyStatusHistory"("vacancyId");

-- CreateIndex
CREATE INDEX "VacancyStatusHistory_toStatus_idx" ON "VacancyStatusHistory"("toStatus");

-- CreateIndex
CREATE INDEX "VacancyStatusHistory_createdAt_idx" ON "VacancyStatusHistory"("createdAt");

-- AddForeignKey
ALTER TABLE "VacancyStatusHistory" ADD CONSTRAINT "VacancyStatusHistory_vacancyId_fkey" FOREIGN KEY ("vacancyId") REFERENCES "Vacancy"("id") ON DELETE CASCADE ON UPDATE CASCADE;
