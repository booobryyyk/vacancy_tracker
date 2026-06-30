import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDateInput } from "@/components/vacancies/vacancy-format";

type AddVacancyFormProps = {
  action: (formData: FormData) => void | Promise<void>;
};

export function AddVacancyForm({ action }: AddVacancyFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Add vacancy</CardTitle>
        <CardDescription>
          Paste a public DOU or Djinni URL. Metadata will be fetched when possible.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor="url">Vacancy URL</Label>
            <Input
              id="url"
              name="url"
              type="url"
              placeholder="https://jobs.dou.ua/companies/.../vacancies/..."
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="appliedAt">Applied date</Label>
              <Input id="appliedAt" name="appliedAt" type="date" defaultValue={formatDateInput()} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title override</Label>
              <Input id="title" name="title" placeholder="Optional" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company">Company override</Label>
              <Input id="company" name="company" placeholder="Optional" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="techStack">Tech stack override</Label>
              <Input id="techStack" name="techStack" placeholder="Optional" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" placeholder="Recruiter, expectations, next steps..." />
          </div>

          <Button type="submit" className="w-full sm:w-fit">
            <Plus className="size-4" aria-hidden="true" />
            Add vacancy
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
