import { logoutAction } from "@/app/login/actions";
import { AppShell } from "@/components/layout/app-shell";
import { requireAuth } from "@/server/services/auth.service";

export default async function VacanciesLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();

  return <AppShell logoutAction={logoutAction}>{children}</AppShell>;
}
