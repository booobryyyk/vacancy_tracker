"use server";

import { Prisma, VacancySource, VacancyStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAuth } from "@/server/services/auth.service";
import { createVacancy, updateVacancy } from "@/server/services/vacancy.service";

const optionalTextSchema = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().max(2000).optional(),
);

const dateInputSchema = z
  .string()
  .optional()
  .transform((value) => (value ? new Date(`${value}T00:00:00.000Z`) : new Date()))
  .refine((value) => !Number.isNaN(value.getTime()), "Invalid date");

const createVacancySchema = z.object({
  url: z.string().trim().url().max(2048),
  title: optionalTextSchema,
  company: optionalTextSchema,
  techStack: optionalTextSchema,
  appliedAt: dateInputSchema,
  notes: optionalTextSchema,
});

const updateVacancySchema = z.object({
  url: z.string().trim().url().max(2048),
  source: z.nativeEnum(VacancySource),
  title: optionalTextSchema,
  company: optionalTextSchema,
  techStack: optionalTextSchema,
  appliedAt: dateInputSchema,
  status: z.nativeEnum(VacancyStatus),
  notes: optionalTextSchema,
});

function formDataToObject(formData: FormData) {
  return Object.fromEntries(formData.entries());
}

function vacancyErrorRedirect(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    redirect("/vacancies?error=duplicate");
  }

  redirect("/vacancies?error=save-failed");
}

export async function createVacancyAction(formData: FormData) {
  await requireAuth();

  const parsed = createVacancySchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    redirect("/vacancies?error=invalid");
  }

  try {
    await createVacancy(parsed.data);
  } catch (error) {
    vacancyErrorRedirect(error);
  }

  revalidatePath("/vacancies");
  redirect("/vacancies");
}

export async function updateVacancyAction(id: string, formData: FormData) {
  await requireAuth();

  const parsed = updateVacancySchema.safeParse(formDataToObject(formData));

  if (!parsed.success) {
    redirect(`/vacancies/${id}/edit?error=invalid`);
  }

  try {
    await updateVacancy(id, parsed.data);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect(`/vacancies/${id}/edit?error=duplicate`);
    }

    redirect(`/vacancies/${id}/edit?error=save-failed`);
  }

  revalidatePath("/vacancies");
  revalidatePath(`/vacancies/${id}/edit`);
  redirect("/vacancies");
}
