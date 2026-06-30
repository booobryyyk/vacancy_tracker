import type { VacancyStatusHistory } from "@prisma/client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime, vacancyStatusLabels } from "@/components/vacancies/vacancy-format";

type StatusHistoryListProps = {
  history: VacancyStatusHistory[];
};

export function StatusHistoryList({ history }: StatusHistoryListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Status history</CardTitle>
        <CardDescription>Manual and automatic status changes.</CardDescription>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">No status history yet.</p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="rounded-xl border px-4 py-3 text-sm">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-medium">
                    {item.fromStatus ? vacancyStatusLabels[item.fromStatus] : "Created"} to{" "}
                    {vacancyStatusLabels[item.toStatus]}
                  </p>
                  <p className="text-muted-foreground">{formatDateTime(item.createdAt)}</p>
                </div>
                <p className="mt-1 text-muted-foreground">
                  {item.changedBy === "system" ? "Automatic checker" : "Manual update"}
                  {item.reason ? `: ${item.reason}` : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
