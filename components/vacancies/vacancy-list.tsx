import type { VacancyCardData } from "@/components/vacancies/vacancy-card-data";
import { VacancyCard } from "@/components/vacancies/vacancy-card";

type VacancyListProps = {
  vacancies: VacancyCardData[];
  emptyTitle?: string;
  emptyMessage?: string;
};

export function VacancyList({
  vacancies,
  emptyTitle = "No vacancies yet",
  emptyMessage = "Add your first public DOU or Djinni vacancy URL to start tracking it.",
}: VacancyListProps) {
  if (vacancies.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-white px-5 py-10 text-center">
        <h2 className="text-lg font-semibold">{emptyTitle}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {vacancies.map((vacancy) => (
        <VacancyCard key={vacancy.id} vacancy={vacancy} />
      ))}
    </div>
  );
}
