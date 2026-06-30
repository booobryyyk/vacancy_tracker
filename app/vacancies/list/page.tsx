import { VacancySource, VacancyStatus } from "@prisma/client";

import { serializeVacancyCardData } from "@/components/vacancies/vacancy-card-data";
import { VacancyFilters } from "@/components/vacancies/vacancy-filters";
import { InfiniteVacancyList } from "@/components/vacancies/infinite-vacancy-list";
import { listVacanciesPage } from "@/server/services/vacancy.service";

export const dynamic = "force-dynamic";

type VacancyListPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parseStatus(value: string | undefined) {
  return Object.values(VacancyStatus).includes(value as VacancyStatus)
    ? (value as VacancyStatus)
    : undefined;
}

function parseSource(value: string | undefined) {
  return Object.values(VacancySource).includes(value as VacancySource)
    ? (value as VacancySource)
    : undefined;
}

function parseDate(value: string | undefined) {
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

export default async function VacancyListPage({ searchParams }: VacancyListPageProps) {
  const params = await searchParams;
  const status = parseStatus(firstParam(params.status));
  const source = parseSource(firstParam(params.source));
  const company = firstParam(params.company)?.trim() || undefined;
  const dateFromValue = firstParam(params.dateFrom);
  const dateToValue = firstParam(params.dateTo);
  const dateFrom = parseDate(dateFromValue);
  const dateTo = nextUtcDay(parseDate(dateToValue));
  const page = await listVacanciesPage({ status, source, company, dateFrom, dateTo });
  const filterKey = [status, source, company, dateFromValue, dateToValue].filter(Boolean).join(":");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Applications archive</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">All vacancies</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Filter applied vacancies by status, source, company, and applied date range.
        </p>
      </div>

      <VacancyFilters
        selectedCompany={company}
        selectedDateFrom={dateFromValue}
        selectedDateTo={dateToValue}
        selectedSource={source}
        selectedStatus={status}
      />

      <InfiniteVacancyList
        key={filterKey}
        filters={{
          status,
          source,
          company,
          dateFrom: dateFromValue,
          dateTo: dateToValue,
        }}
        initialVacancies={page.vacancies.map(serializeVacancyCardData)}
        initialNextCursor={page.nextCursor}
        emptyTitle="No matching vacancies"
        emptyMessage="Try changing filters or add a new vacancy from the add page."
      />
    </div>
  );
}
