import { packLabel } from "./order.ts";
import type { LeadChange, LeadStore, NewLead } from "./lead-store.ts";

/**
 * A Telegram message for each order, sent by the owner's own bot (TELEGRAM_BOT_TOKEN, from @BotFather).
 * The chat that receives it is linked from the dashboard and kept with the orders.
 */
export interface TelegramChat {
  id: number;
  name: string;
  /** The last message did not arrive. The dashboard says so. */
  failed?: boolean;
}

export function readTelegramToken(env: NodeJS.ProcessEnv = process.env): string | null {
  const token = env.TELEGRAM_BOT_TOKEN?.trim() ?? "";
  return /^\d+:[\w-]{30,}$/.test(token) ? token : null;
}

class TelegramError extends Error {
  /** false when trying again cannot help: wrong token, bot blocked by its owner... */
  readonly retry: boolean;
  constructor(message: string, retry: boolean) {
    super(message);
    this.retry = retry;
  }
}

/** The address contains the token: errors must never repeat it. */
async function call<T>(token: string, method: string, body: object = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
  } catch (error) {
    throw new TelegramError(`${method}: ${(error as Error).name}`, true);
  }
  const answer = (await response.json().catch(() => null)) as { ok?: boolean; result?: T; description?: string } | null;
  if (!answer?.ok) {
    throw new TelegramError(`${method}: ${response.status} ${answer?.description ?? ""}`, response.status === 429 || response.status >= 500);
  }
  return answer.result as T;
}

export const botName = async (token: string) => (await call<{ username: string }>(token, "getMe")).username;

interface Update {
  message?: { text?: string; chat: { id: number; type: string; first_name?: string; last_name?: string } };
}

/** The private chat that opened the bot with the dashboard's own link. Anyone else who writes to the bot is ignored. */
export async function findChat(token: string, code: string): Promise<TelegramChat | null> {
  const updates = await call<Update[]>(token, "getUpdates", { offset: -100, allowed_updates: ["message"] });
  const found = updates.map((update) => update.message).filter((message) => message?.chat.type === "private" && message.text === `/start ${code}`).pop();
  return found ? { id: found.chat.id, name: [found.chat.first_name, found.chat.last_name].filter(Boolean).join(" ") } : null;
}

type Button = { text: string; url: string };
export async function sendMessage(token: string, chat: number, text: string, buttons: Button[] = []) {
  await call(token, "sendMessage", {
    chat_id: chat,
    text,
    link_preview_options: { is_disabled: true },
    ...(buttons.length ? { reply_markup: { inline_keyboard: [buttons] } } : {}),
  });
}

/* ---------- Linked chat ---------- */

/** Tied to the bot: with another bot, the chat has to be linked again. */
const settingFor = (token: string) => `telegram:${token.split(":")[0]}`;

export async function linkedChat(store: LeadStore, token: string): Promise<TelegramChat | null> {
  const saved = await store.getSetting(settingFor(token));
  return saved ? (JSON.parse(saved) as TelegramChat) : null;
}
export const saveChat = (store: LeadStore, token: string, chat: TelegramChat | null) =>
  store.setSetting(settingFor(token), chat && JSON.stringify(chat));

/* ---------- Message for an order ---------- */

/**
 * Plain text, so nothing a customer types can change its look. Nothing isolates numbers inside Arabic lines either:
 * the price has no separator ("5 200" would read "200 5"), and "Tél" keeps the plus sign on the correct side.
 */
export function orderMessage(lead: NewLead, change: LeadChange): string {
  const source = [lead.utm_source, lead.utm_campaign].filter(Boolean).join(" / ") || (lead.fbclid ? "Facebook / Instagram" : "");
  return [
    change === "corrected" ? "الزبون صحّح معلوماته" : "طلب جديد",
    "",
    lead.name,
    `المدينة: ${lead.city}`,
    `Tél : ${lead.phone}`,
    `${packLabel(lead.packId, "ar")}: ${lead.priceFrom ? "ابتداءً من " : ""}${lead.price} درهم`,
    ...(lead.message ? [`ملاحظة: ${lead.message}`] : []),
    ...(source ? [`الإعلان: ${source}`] : []),
  ].join("\n");
}

/** Never throws: an order is safe in the dashboard whatever happens here. */
export async function notifyOrder(store: LeadStore, lead: NewLead, change: LeadChange, siteUrl: string, pause = 2000) {
  const token = readTelegramToken();
  if (!token || change === "same") return;
  try {
    const chat = await linkedChat(store, token);
    if (!chat) return;
    const send = () =>
      sendMessage(token, chat.id, orderMessage(lead, change), [
        { text: "واتساب", url: `https://wa.me/${lead.phone.replace(/\D/g, "")}` },
        // Telegram refuses a whole message when one of its buttons leads to a local address.
        ...(siteUrl.startsWith("https://") ? [{ text: "لوحة الطلبات", url: `${siteUrl}/admin` }] : []),
      ]);
    try {
      await send().catch(async (error: TelegramError) => {
        if (!error.retry) throw error;
        await new Promise((resolve) => setTimeout(resolve, pause));
        await send();
      });
      if (chat.failed) await saveChat(store, token, { id: chat.id, name: chat.name });
    } catch (error) {
      console.error("[telegram] order not announced:", lead.id, String(error));
      await saveChat(store, token, { ...chat, failed: true });
    }
  } catch (error) {
    console.error("[telegram]", lead.id, String(error));
  }
}
