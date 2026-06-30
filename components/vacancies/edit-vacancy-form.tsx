import { VacancySource, VacancyStatus, type Vacancy } from "@prisma/client";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  formatDateInput,
  vacancySourceLabels,
  vacancyStatusLabels,
} from "@/components/vacancies/vacancy-format";

type EditVacancyFormProps = {
  vacancy: Vacancy;
  action: (formData: FormData) => void | Promise<void>;
};

export function EditVacancyForm({ vacancy, action }: EditVacancyFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Vacancy details</CardTitle>
        <CardDescription>
          Closed vacancies remain editable, including changing the status back manually.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input id="url" name="url" type="url" defaultValue={vacancy.url} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select id="source" name="source" defaultValue={vacancy.source}>
                {Object.values(VacancySource).map((source) => (
                  <option key={source} value={source}>
                    {vacancySourceLabels[source]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={vacancy.status}>
                {Object.values(VacancyStatus).map((status) => (
                  <option key={status} value={status}>
                    {vacancyStatusLabels[status]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" defaultValue={vacancy.title ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" defaultValue={vacancy.company ?? ""} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appliedAt">Applied date</Label>
              <Input
                id="appliedAt"
                name="appliedAt"
                type="date"
                defaultValue={formatDateInput(vacancy.appliedAt)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="techStack">Tech stack</Label>
              <Input id="techStack" name="techStack" defaultValue={vacancy.techStack ?? ""} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" defaultValue={vacancy.notes ?? ""} />
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button asChild variant="outline">
              <Link href="/vacancies">Cancel</Link>
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
