import { notFound } from "next/navigation";

import { updateVacancyAction } from "@/app/vacancies/actions";
import { EditVacancyForm } from "@/components/vacancies/edit-vacancy-form";
import { StatusHistoryList } from "@/components/vacancies/status-history-list";
import { getVacancyWithHistory } from "@/server/services/vacancy.service";

export const dynamic = "force-dynamic";

type EditVacancyPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

function errorMessage(error?: string) {
  const messages: Record<string, string> = {
    invalid: "Check the form fields and try again.",
    duplicate: "Another vacancy already uses this URL.",
    "save-failed": "Could not save the vacancy. Try again later.",
  };

  return error ? messages[error] : undefined;
}

export default async function EditVacancyPage({ params, searchParams }: EditVacancyPageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const { vacancy, history } = await getVacancyWithHistory(id);

  if (!vacancy) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Edit vacancy</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          {vacancy.title ?? vacancy.company ?? "Untitled vacancy"}
        </h1>
      </div>

      {errorMessage(query.error) ? (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMessage(query.error)}
        </div>
      ) : null}

      <EditVacancyForm vacancy={vacancy} action={updateVacancyAction.bind(null, vacancy.id)} />
      <StatusHistoryList history={history} />
    </div>
  );
}
