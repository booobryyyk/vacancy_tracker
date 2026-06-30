import "server-only";

import type { Vacancy } from "@prisma/client";

export type TelegramSendResult =
  | { sent: true }
  | { sent: false; reason: string };

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function vacancyLabel(vacancy: Pick<Vacancy, "title" | "company" | "url">) {
  if (vacancy.title && vacancy.company) {
    return `${vacancy.title} at ${vacancy.company}`;
  }

  return vacancy.title ?? vacancy.company ?? vacancy.url;
}

export async function sendTelegramMessage(text: string): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return { sent: false, reason: "Telegram is not configured" };
  }

  let response: Response;

  try {
    response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: false,
      }),
    });
  } catch (error) {
    return {
      sent: false,
      reason: error instanceof Error ? error.message : "Telegram request failed",
    };
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");

    return {
      sent: false,
      reason: `Telegram API returned HTTP ${response.status}${
        errorText ? `: ${errorText.slice(0, 300)}` : ""
      }`,
    };
  }

  return { sent: true };
}

export async function sendVacancyClosedNotification(vacancy: Vacancy, reason?: string) {
  const lines = [
    "<b>Vacancy closed by company</b>",
    escapeHtml(vacancyLabel(vacancy)),
    `<a href="${escapeHtml(vacancy.url)}">Open vacancy</a>`,
  ];

  if (reason) {
    lines.push(`Reason: ${escapeHtml(reason)}`);
  }

  return sendTelegramMessage(lines.join("\n"));
}

export async function sendDailyClosedSummary(vacancies: Vacancy[], dateLabel: string) {
  if (vacancies.length === 0) {
    return sendTelegramMessage(`No vacancies were closed by company on ${dateLabel}.`);
  }

  const lines = [
    `<b>Daily vacancy summary for ${escapeHtml(dateLabel)}</b>`,
    `${vacancies.length} ${vacancies.length === 1 ? "vacancy was" : "vacancies were"} closed by company:`,
    ...vacancies.map(
      (vacancy, index) =>
        `${index + 1}. <a href="${escapeHtml(vacancy.url)}">${escapeHtml(
          vacancyLabel(vacancy),
        )}</a>`,
    ),
  ];

  return sendTelegramMessage(lines.join("\n"));
}
