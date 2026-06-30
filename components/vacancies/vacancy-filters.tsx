import Link from "next/link";
import { VacancySource, VacancyStatus } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  vacancySourceLabels,
  vacancyStatusLabels,
} from "@/components/vacancies/vacancy-format";

type VacancyFiltersProps = {
  selectedCompany?: string;
  selectedDateFrom?: string;
  selectedDateTo?: string;
  selectedSource?: VacancySource;
  selectedStatus?: VacancyStatus;
};

export function VacancyFilters({
  selectedCompany,
  selectedDateFrom,
  selectedDateTo,
  selectedSource,
  selectedStatus,
}: VacancyFiltersProps) {
  return (
    <Card>
      <CardContent className="pt-5">
        <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_1fr_auto_auto] lg:items-end">
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={selectedStatus ?? ""}>
              <option value="">All statuses</option>
              {Object.values(VacancyStatus).map((status) => (
                <option key={status} value={status}>
                  {vacancyStatusLabels[status]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="source">Source</Label>
            <Select id="source" name="source" defaultValue={selectedSource ?? ""}>
              <option value="">All sources</option>
              {Object.values(VacancySource).map((source) => (
                <option key={source} value={source}>
                  {vacancySourceLabels[source]}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              name="company"
              placeholder="Company name"
              defaultValue={selectedCompany ?? ""}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateFrom">Applied from</Label>
            <Input id="dateFrom" name="dateFrom" type="date" defaultValue={selectedDateFrom ?? ""} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateTo">Applied to</Label>
            <Input id="dateTo" name="dateTo" type="date" defaultValue={selectedDateTo ?? ""} />
          </div>

          <Button type="submit" variant="secondary">
            Apply
          </Button>
          <Button asChild type="button" variant="ghost">
            <Link href="/vacancies/list">Reset</Link>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
