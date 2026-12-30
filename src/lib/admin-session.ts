import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Sign-in for the dashboard: one password, kept in ADMIN_PASSWORD.
 * The cookie holds an end date and its signature, made with a key derived from the password.
 * Changing the password therefore signs every device out.
 */
export const MIN_PASSWORD = 12;
export const MAX_ATTEMPTS = 10;
export const SESSION_SECONDS = 30 * 24 * 60 * 60;

/** null while the password is missing or too short: the dashboard then stays closed. */
export function readAdminPassword(env: NodeJS.ProcessEnv = process.env): string | null {
  const password = env.ADMIN_PASSWORD?.trim() ?? "";
  return password.length >= MIN_PASSWORD ? password : null;
}

const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const hash = (value: string) => createHash("sha256").update(value).digest();
export const isPassword = (typed: string, password: string) => same(hash(typed.trim()), hash(password));

let cached: { password: string; key: Buffer } | null = null;
function keyFor(password: string) {
  if (cached?.password !== password) cached = { password, key: scryptSync(password, "posmarko-dashboard", 32) };
  return cached.key;
}
const sign = (value: string, password: string) => createHmac("sha256", keyFor(password)).update(value).digest();

export function createSession(password: string, now = Date.now()): string {
  const end = String(now + SESSION_SECONDS * 1000);
  return `${end}.${sign(`session:${end}`, password).toString("base64url")}`;
}

export function isSession(cookie: string | undefined, password: string, now = Date.now()): boolean {
  const [end, signature, ...rest] = (cookie ?? "").split(".");
  if (!/^\d{13}$/.test(end) || !signature || rest.length > 0 || Number(end) <= now) return false;
  return same(Buffer.from(signature, "base64url"), sign(`session:${end}`, password));
}

/** Proves that a Telegram chat was opened from the dashboard. Telegram accepts letters, digits, "_" and "-" there. */
export const telegramCode = (token: string, password: string) => sign(`telegram:${token}`, password).toString("base64url");

/** Counts attempts per visitor without keeping their address. */
export const visitorId = (ip: string, password: string) => sign(`visitor:${ip}`, password).toString("base64url");
