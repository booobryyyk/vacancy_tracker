"use server";

import { redirect } from "next/navigation";

import {
  clearSession,
  createSession,
  verifyPassword,
} from "@/server/services/auth.service";

export async function loginAction(formData: FormData) {
  const password = formData.get("password");

  if (typeof password !== "string" || !(await verifyPassword(password))) {
    redirect("/login?error=invalid");
  }

  await createSession();
  redirect("/vacancies");
}

export async function logoutAction() {
  await clearSession();
  redirect("/login");
}
