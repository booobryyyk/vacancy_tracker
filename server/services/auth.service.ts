import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "vacancy_tracker_session";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;

  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }

  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getAuthSecret()).update(value).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function verifySessionValue(value?: string) {
  if (!value) {
    return false;
  }

  const [expiresAt, signature] = value.split(".");
  const expiresAtNumber = Number(expiresAt);

  if (!expiresAt || !signature || Number.isNaN(expiresAtNumber)) {
    return false;
  }

  if (Date.now() > expiresAtNumber) {
    return false;
  }

  return safeEqual(sign(expiresAt), signature);
}

export async function isAuthenticated() {
  const cookieStore = await cookies();

  return verifySessionValue(cookieStore.get(COOKIE_NAME)?.value);
}

export async function requireAuth() {
  if (!(await isAuthenticated())) {
    redirect("/login");
  }
}

export async function verifyPassword(password: string) {
  const appPassword = process.env.APP_PASSWORD;

  if (!appPassword) {
    throw new Error("APP_PASSWORD is not configured");
  }

  return safeEqual(password, appPassword);
}

export async function createSession() {
  const cookieStore = await cookies();
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  const payload = String(expiresAt);

  cookieStore.set(COOKIE_NAME, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expiresAt),
  });
}

export async function clearSession() {
  const cookieStore = await cookies();

  cookieStore.delete(COOKIE_NAME);
}

export function isValidCronRequest(authorizationHeader: string | null) {
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || !authorizationHeader?.startsWith("Bearer ")) {
    return false;
  }

  const token = authorizationHeader.slice("Bearer ".length);

  return safeEqual(token, cronSecret);
}
