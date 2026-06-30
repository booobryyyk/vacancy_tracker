import Link from "next/link";

import { Button } from "@/components/ui/button";

type AppShellProps = {
  children: React.ReactNode;
  logoutAction: () => void | Promise<void>;
};

export function AppShell({ children, logoutAction }: AppShellProps) {
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/vacancies" className="font-semibold tracking-tight">
              Vacancy Tracker
            </Link>
            <nav className="flex items-center gap-3 text-sm text-muted-foreground">
              <Link href="/vacancies" className="hover:text-foreground">
                Add vacancy
              </Link>
              <Link href="/vacancies/list" className="hover:text-foreground">
                All vacancies
              </Link>
            </nav>
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Log out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-5 sm:py-8">{children}</main>
    </div>
  );
}
