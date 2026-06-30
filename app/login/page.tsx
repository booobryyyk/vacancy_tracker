import { redirect } from "next/navigation";

import { loginAction } from "@/app/login/actions";
import { LoginForm } from "@/components/auth/login-form";
import { isAuthenticated } from "@/server/services/auth.service";

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (await isAuthenticated()) {
    redirect("/vacancies");
  }

  const params = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <LoginForm action={loginAction} hasError={params.error === "invalid"} />
    </main>
  );
}
