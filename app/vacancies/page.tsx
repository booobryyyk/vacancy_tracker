import Link from "next/link";

import { createVacancyAction } from "@/app/vacancies/actions";
import { AddVacancyForm } from "@/components/vacancies/add-vacancy-form";
import { VacancyList } from "@/components/vacancies/vacancy-list";
import { Button } from "@/components/ui/button";
import { listLatestVacancies } from "@/server/services/vacancy.service";

export const dynamic = "force-dynamic";

type VacanciesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function errorMessage(error?: string) {
  const messages: Record<string, string> = {
    invalid: "Check the form fields and try again.",
    duplicate: "This vacancy URL already exists.",
    "save-failed": "Could not save the vacancy. Try again later.",
  };

  return error ? messages[error] : undefined;
}

export default async function VacanciesPage({ searchParams }: VacanciesPageProps) {
  const params = await searchParams;
  const latestVacancies = await listLatestVacancies(5);
  const error = errorMessage(firstParam(params.error));

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-slate-950 px-5 py-6 text-white shadow-sm sm:px-7">
        <p className="text-sm font-medium text-blue-200">Personal job search cockpit</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-balance">Vacancy Tracker</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Paste public DOU or Djinni vacancies, keep your application status current, and let
              the scheduled checker detect closed positions.
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm">
            <span className="block text-slate-300">Latest shown</span>
            <span className="text-2xl font-semibold">{latestVacancies.length}</span>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      ) : null}

      <AddVacancyForm action={createVacancyAction} />

      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Latest applied vacancies</h2>
            <p className="text-sm text-muted-foreground">The 5 newest vacancies by applied date.</p>
          </div>
          <Button asChild variant="outline" className="w-full sm:w-fit">
            <Link href="/vacancies/list">View all vacancies</Link>
          </Button>
        </div>
        <VacancyList vacancies={latestVacancies} />
      </section>
    </div>
  );
}
