import "server-only";

import { VacancySource } from "@prisma/client";
import * as cheerio from "cheerio";

export type ParsedVacancy = {
  title?: string;
  company?: string;
  techStack?: string;
};

export type VacancyAvailabilityResult = {
  unavailable: boolean;
  reason?: string;
  metadata?: ParsedVacancy;
};

const closedTextPatterns = [
  /this\s+(job|vacancy)\s+is\s+no\s+longer\s+active/i,
  /job\s+is\s+(inactive|closed|archived)/i,
  /vacancy\s+is\s+(inactive|closed|archived|not\s+available)/i,
  /position\s+is\s+(closed|not\s+available)/i,
  /page\s+not\s+found/i,
  /not\s+found/i,
  /does\s+not\s+exist/i,
  /ваканс(ія|ію)\s+(не\s*активна|закрита|закрито|видалена|недоступна)/i,
  /ваканс(ия|ию)\s+(не\s*активна|закрыта|закрыто|удалена|недоступна)/i,
  /закрит[ао]\s+ваканс(ія|ію)/i,
  /закрыт[ао]\s+ваканс(ия|ию)/i,
  /позиція\s+(закрита|недоступна)/i,
  /сторінк[ау]\s+не\s+знайдено/i,
  /страниц[ау]\s+не\s+найдено/i,
];

function cleanText(value?: string | null) {
  return value?.replace(/\s+/g, " ").trim() || undefined;
}

function firstText($: cheerio.CheerioAPI, selectors: string[]) {
  for (const selector of selectors) {
    const value = cleanText($(selector).first().text());

    if (value) {
      return value;
    }
  }

  return undefined;
}

function firstAttr($: cheerio.CheerioAPI, selectors: string[], attr: string) {
  for (const selector of selectors) {
    const value = cleanText($(selector).first().attr(attr));

    if (value) {
      return value;
    }
  }

  return undefined;
}

function normalizeTitle(title?: string) {
  return cleanText(
    title
      ?.replace(/\s+\|\s+DOU$/i, "")
      .replace(/\s+\|\s+Djinni$/i, "")
      .replace(/\s+-\s+Djinni$/i, ""),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringFromUnknown(value: unknown) {
  return typeof value === "string" ? cleanText(value) : undefined;
}

function jsonLdTypeMatches(value: unknown, expectedType: string) {
  if (typeof value === "string") {
    return value === expectedType;
  }

  return Array.isArray(value) && value.includes(expectedType);
}

function findJsonLdRecord(value: unknown, expectedType: string): Record<string, unknown> | undefined {
  if (Array.isArray(value)) {
    for (const item of value) {
      const match = findJsonLdRecord(item, expectedType);

      if (match) {
        return match;
      }
    }
  }

  if (!isRecord(value)) {
    return undefined;
  }

  if (jsonLdTypeMatches(value["@type"], expectedType)) {
    return value;
  }

  return findJsonLdRecord(value["@graph"], expectedType);
}

function firstJsonLdRecord($: cheerio.CheerioAPI, expectedType: string) {
  const scripts = $('script[type="application/ld+json"]').toArray();

  for (const script of scripts) {
    try {
      const parsed = JSON.parse($(script).text());
      const record = findJsonLdRecord(parsed, expectedType);

      if (record) {
        return record;
      }
    } catch {
      // Ignore malformed structured data and fall back to visible HTML.
    }
  }

  return undefined;
}

function jsonLdOrganizationName(value: unknown) {
  if (typeof value === "string") {
    return cleanText(value);
  }

  if (Array.isArray(value)) {
    return jsonLdOrganizationName(value[0]);
  }

  if (!isRecord(value)) {
    return undefined;
  }

  return stringFromUnknown(value.name);
}

function extractDjinniCompanyFromMetaTitle(title?: string) {
  const normalized = normalizeTitle(title);
  const match = normalized?.match(/\s(?:в|at)\s([^|–—-]+)$/i);

  return cleanText(match?.[1]);
}

function extractTextTechStack($: cheerio.CheerioAPI) {
  const bodyText = cleanText($("body").text());

  if (!bodyText) {
    return undefined;
  }

  const match = bodyText.match(
    /(?:tech stack|технології|технологии|навички|навыки|skills)[:\s]+(.{3,180})/i,
  );

  return cleanText(match?.[1]?.replace(/(опис|description|requirements).*/i, ""));
}

function parseDouVacancy($: cheerio.CheerioAPI): ParsedVacancy {
  const title = normalizeTitle(
    firstText($, ["h1.g-h2", ".b-vacancy h1", "h1"]) ??
      firstAttr($, ['meta[property="og:title"]', 'meta[name="twitter:title"]'], "content"),
  );
  const company = firstText($, [
    ".b-compinfo .l-n a",
    ".b-compinfo .l-n",
    ".company-info a",
    'a[href*="/companies/"]',
  ]);
  const techStack =
    firstText($, [".sh-info", ".b-vacancy__tech", ".tags", ".skills"]) ??
    firstAttr($, ['meta[name="keywords"]'], "content") ??
    extractTextTechStack($);

  return { title, company, techStack };
}

function parseDjinniVacancy($: cheerio.CheerioAPI): ParsedVacancy {
  const jobPosting = firstJsonLdRecord($, "JobPosting");
  const metaTitle = firstAttr(
    $,
    ['meta[property="og:title"]', 'meta[name="twitter:title"]'],
    "content",
  );
  const title = normalizeTitle(
    firstText($, ["h1", ".job-details--title", ".job-title"]) ??
      stringFromUnknown(jobPosting?.title) ??
      metaTitle,
  );
  const company = firstText($, [
    '.job-post-page header a[href*="/jobs/company-"]',
    'a.text-secondary[href*="/jobs/company-"]',
    'a[href*="/jobs/company-"]',
    '[itemprop="hiringOrganization"] [itemprop="name"]',
    '[itemprop="hiringOrganization"]',
    '[data-testid="company-name"]',
    ".job-details--company-name",
    ".company-name",
    'a[href*="/company/"]',
  ]) ??
    jsonLdOrganizationName(jobPosting?.hiringOrganization) ??
    extractDjinniCompanyFromMetaTitle(metaTitle);
  const techStack =
    firstText($, [
      '[data-testid="job-skills"]',
      ".job-additional-info--item",
      ".job-skills",
      ".tags",
    ]) ??
    stringFromUnknown(jobPosting?.category) ??
    stringFromUnknown(jobPosting?.industry) ??
    firstAttr($, ['meta[name="keywords"]'], "content") ??
    extractTextTechStack($);

  return { title, company, techStack };
}

function parseGenericVacancy($: cheerio.CheerioAPI): ParsedVacancy {
  const title = normalizeTitle(
    firstText($, ["h1"]) ?? firstAttr($, ['meta[property="og:title"]'], "content"),
  );
  const company = firstAttr($, ['meta[property="og:site_name"]'], "content");
  const techStack = firstAttr($, ['meta[name="keywords"]'], "content") ?? extractTextTechStack($);

  return { title, company, techStack };
}

function parseHtml(html: string, source: VacancySource) {
  const $ = cheerio.load(html);

  if (source === VacancySource.DOU) {
    return parseDouVacancy($);
  }

  if (source === VacancySource.DJINNI) {
    return parseDjinniVacancy($);
  }

  return parseGenericVacancy($);
}

function looksClosedOrMissing(html: string) {
  const $ = cheerio.load(html);
  const title = cleanText($("title").text()) ?? "";
  const h1 = cleanText($("h1").first().text()) ?? "";
  const visibleText = cleanText($("body").text()) ?? "";
  const importantText = `${title} ${h1} ${visibleText.slice(0, 6000)}`;

  return closedTextPatterns.some((pattern) => pattern.test(importantText));
}

export function detectVacancySource(url: string) {
  try {
    const hostname = new URL(url).hostname.toLowerCase();

    if (hostname.includes("dou.ua")) {
      return VacancySource.DOU;
    }

    if (hostname.includes("djinni.co")) {
      return VacancySource.DJINNI;
    }
  } catch {
    return VacancySource.OTHER;
  }

  return VacancySource.OTHER;
}

async function fetchVacancyPage(url: string) {
  const response = await fetch(url, {
    headers: {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "User-Agent":
        "Mozilla/5.0 (compatible; VacancyTracker/1.0; +https://vercel.app)",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  const finalUrl = response.url.toLowerCase();

  if (response.status === 404 || response.status === 410) {
    return {
      unavailable: true,
      reason: `HTTP ${response.status}`,
      html: "",
      finalUrl,
      status: response.status,
    };
  }

  if (!response.ok) {
    return {
      unavailable: false,
      reason: `HTTP ${response.status}`,
      html: "",
      finalUrl,
      status: response.status,
    };
  }

  return {
    unavailable: false,
    html: await response.text(),
    finalUrl,
    status: response.status,
  };
}

export async function fetchVacancyMetadata(url: string): Promise<ParsedVacancy> {
  const source = detectVacancySource(url);

  try {
    const page = await fetchVacancyPage(url);

    if (!page.html) {
      return {};
    }

    return parseHtml(page.html, source);
  } catch {
    return {};
  }
}

export async function checkVacancyAvailability(
  url: string,
): Promise<VacancyAvailabilityResult> {
  const source = detectVacancySource(url);

  try {
    const page = await fetchVacancyPage(url);

    if (page.unavailable) {
      return { unavailable: true, reason: page.reason };
    }

    if (!page.html) {
      return { unavailable: false, reason: page.reason };
    }

    if (
      page.finalUrl.includes("not-found") ||
      page.finalUrl.includes("404") ||
      looksClosedOrMissing(page.html)
    ) {
      return {
        unavailable: true,
        reason: "Page content indicates that the vacancy is closed or missing",
        metadata: parseHtml(page.html, source),
      };
    }

    return {
      unavailable: false,
      metadata: parseHtml(page.html, source),
    };
  } catch (error) {
    return {
      unavailable: false,
      reason: error instanceof Error ? error.message : "Fetch failed",
    };
  }
}
