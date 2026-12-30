"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isSignedIn, SESSION_COOKIE } from "@/lib/admin";
import { createSession, isPassword, MAX_ATTEMPTS, readAdminPassword, SESSION_SECONDS, telegramCode, visitorId } from "@/lib/admin-session";
import { isLeadStatus } from "@/lib/lead-store";
import { getLeadStore } from "@/lib/leads";
import { findChat, linkedChat, readTelegramToken, saveChat, sendMessage } from "@/lib/telegram";

const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/admin" } as const;

export type LoginState = { error: "wrong" | "tooMany" | "unavailable" } | null;

export async function login(_previous: LoginState, form: FormData): Promise<LoginState> {
  const password = readAdminPassword();
  const store = getLeadStore();
  const typed = form.get("password");
  if (!password || !store) return { error: "unavailable" };
  if (typeof typed !== "string" || typed.length > 200) return { error: "wrong" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const visitor = visitorId(ip, password);
  try {
    // Counted before the check, so sending many guesses at once does not get around the limit.
    if ((await store.countAttempt(visitor)) > MAX_ATTEMPTS) return { error: "tooMany" };
    if (!isPassword(typed, password)) return { error: "wrong" };
    await store.forgetAttempts(visitor);
  } catch (error) {
    console.error("[admin] sign-in:", String(error));
    return { error: "unavailable" };
  }
  (await cookies()).set(SESSION_COOKIE, createSession(password), { ...cookieOptions, maxAge: SESSION_SECONDS });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  redirect("/admin");
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** true once the new status is stored. */
export async function changeStatus(id: string, status: string): Promise<boolean> {
  if (!(await isSignedIn())) redirect("/admin");
  if (typeof id !== "string" || !UUID.test(id) || !isLeadStatus(status)) return false;
  try {
    if (!(await getLeadStore()?.setStatus(id, status))) return false;
  } catch (error) {
    console.error("[admin] status:", String(error));
    return false;
  }
  revalidatePath("/admin");
  return true;
}

export async function linkTelegram(): Promise<"notFound" | "failed" | null> {
  if (!(await isSignedIn())) redirect("/admin");
  const token = readTelegramToken();
  const password = readAdminPassword();
  const store = getLeadStore();
  if (!token || !password || !store) return "failed";
  try {
    const chat = await findChat(token, telegramCode(token, password));
    if (!chat) return "notFound";
    await sendMessage(token, chat.id, "تم الربط. ستصلك الطلبات الجديدة هنا.");
    await saveChat(store, token, chat);
  } catch (error) {
    console.error("[telegram] link:", String(error));
    return "failed";
  }
  revalidatePath("/admin");
  return null;
}

export async function testTelegram(): Promise<"sent" | "failed"> {
  if (!(await isSignedIn())) redirect("/admin");
  const token = readTelegramToken();
  const store = getLeadStore();
  if (!token || !store) return "failed";
  try {
    const chat = await linkedChat(store, token);
    if (!chat) return "failed";
    await sendMessage(token, chat.id, "تجربة: الإشعارات تعمل.");
    if (chat.failed) await saveChat(store, token, { id: chat.id, name: chat.name });
  } catch (error) {
    console.error("[telegram] test:", String(error));
    return "failed";
  }
  revalidatePath("/admin");
  return "sent";
}

export async function unlinkTelegram(): Promise<null> {
  if (!(await isSignedIn())) redirect("/admin");
  const token = readTelegramToken();
  const store = getLeadStore();
  try {
    if (token && store) await saveChat(store, token, null);
  } catch (error) {
    console.error("[telegram] unlink:", String(error));
  }
  revalidatePath("/admin");
  return null;
}
