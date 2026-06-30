import { redirect } from "next/navigation";

import { isAuthenticated } from "@/server/services/auth.service";

export default async function HomePage() {
  if (await isAuthenticated()) {
    redirect("/vacancies");
  }

  redirect("/login");
}
