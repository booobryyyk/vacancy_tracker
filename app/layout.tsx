import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Vacancy Tracker",
  description: "Track applied vacancies and detect closed positions.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
