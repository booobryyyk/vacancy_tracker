import { CalendarDays, ExternalLink, Pencil, RefreshCw } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { VacancyCardData } from "@/components/vacancies/vacancy-card-data";
import {
  formatDate,
  formatDateTime,
  statusBadgeVariant,
  vacancySourceLabels,
  vacancyStatusLabels,
} from "@/components/vacancies/vacancy-format";

type VacancyCardProps = {
  vacancy: VacancyCardData;
};

export function VacancyCard({ vacancy }: VacancyCardProps) {
  const title = vacancy.title ?? "Untitled vacancy";

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap gap-2">
              <Badge variant={statusBadgeVariant(vacancy.status)}>
                {vacancyStatusLabels[vacancy.status]}
              </Badge>
              <Badge variant="outline">{vacancySourceLabels[vacancy.source]}</Badge>
            </div>
            <div>
              <h2 className="text-lg font-semibold leading-tight">{title}</h2>
              {vacancy.company ? (
                <p className="mt-1 text-sm text-muted-foreground">{vacancy.company}</p>
              ) : null}
            </div>
          </div>

          <div className="flex shrink-0 gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/vacancies/${vacancy.id}/edit`}>
                <Pencil className="size-4" aria-hidden="true" />
                Edit
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <a href={vacancy.url} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" aria-hidden="true" />
                Open
              </a>
            </Button>
          </div>
        </div>

        {vacancy.techStack ? (
          <p className="rounded-xl bg-muted px-3 py-2 text-sm text-muted-foreground">
            {vacancy.techStack}
          </p>
        ) : null}

        {vacancy.notes ? <p className="text-sm leading-6 text-slate-700">{vacancy.notes}</p> : null}

        <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4" aria-hidden="true" />
            Applied {formatDate(vacancy.appliedAt)}
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="size-4" aria-hidden="true" />
            Checked {formatDateTime(vacancy.lastCheckedAt)}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
