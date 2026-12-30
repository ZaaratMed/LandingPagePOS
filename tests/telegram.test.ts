import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test, { afterEach, beforeEach } from "node:test";
import { fileStore, type LeadStore, type NewLead } from "../src/lib/lead-store.ts";
import { findChat, linkedChat, notifyOrder, orderMessage, readTelegramToken, saveChat } from "../src/lib/telegram.ts";

const token = `123456:${"x".repeat(35)}`;
const site = "https://example.com";
const lead: NewLead = {
  id: "00000000-0000-4000-8000-000000000001", receivedAt: "2026-01-01T10:00:00.000Z", name: "Test <b>Client</b>", phone: "+212600000000",
  city: "فاس", serviceArea: "fes", packId: "neuf", pack: "Pack Neuf", price: 5200, priceFrom: true, activityId: null, activity: "",
  message: "", lang: "ar", utm_source: "facebook", utm_campaign: "caisse-fes",
};

type Sent = { method: string; body: Record<string, unknown> };
let sent: Sent[] = [];
/** What Telegram answers next: a result, an error, or no connection. */
let answers: (object | "offline")[] = [];
const realFetch = globalThis.fetch;
const realError = console.error;
let logged: string[] = [];
let folder = "";
let store: LeadStore;

beforeEach(async () => {
  sent = []; answers = []; logged = [];
  folder = await mkdtemp(path.join(tmpdir(), "telegram-"));
  store = fileStore(path.join(folder, "leads.jsonl"));
  process.env.TELEGRAM_BOT_TOKEN = token;
  console.error = (...parts) => void logged.push(parts.join(" "));
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    assert.ok(url.startsWith(`https://api.telegram.org/bot${token}/`));
    sent.push({ method: url.split("/").pop()!, body: JSON.parse(String(init.body)) });
    const answer = answers.shift() ?? { ok: true, result: {} };
    if (answer === "offline") throw new TypeError(`fetch failed ${url}`);
    return Response.json(answer, { status: (answer as { error_code?: number }).error_code ?? 200 });
  }) as typeof fetch;
});
afterEach(async () => {
  globalThis.fetch = realFetch;
  console.error = realError;
  delete process.env.TELEGRAM_BOT_TOKEN;
  await rm(folder, { recursive: true });
  for (const line of logged) assert.ok(!line.includes(token), "the token must never be logged");
});

test("the message reads well in Arabic and carries what is needed to call back", () => {
  assert.equal(orderMessage(lead, "new"), [
    "طلب جديد", "", "Test <b>Client</b>", "المدينة: فاس", "Tél : +212600000000", "باك جديد: ابتداءً من 5200 درهم", "الإعلان: facebook / caisse-fes",
  ].join("\n"));
  const other = orderMessage({ ...lead, packId: "occasion", price: 4200, priceFrom: false, message: "سؤال", utm_source: undefined, utm_campaign: undefined }, "corrected");
  assert.match(other, /^الزبون صحّح معلوماته\n/);
  assert.match(other, /باك مستعمل: 4200 درهم\nملاحظة: سؤال$/);
  assert.ok(orderMessage({ ...lead, name: "x".repeat(80), city: "x".repeat(60), message: "x".repeat(500), utm_source: "x".repeat(300), utm_campaign: "x".repeat(300) }, "new").length < 4096);
});

test("each new or corrected order is announced once, in the linked chat only", async () => {
  await notifyOrder(store, lead, "new", site);
  assert.equal(sent.length, 0, "nothing before a chat is linked");
  await saveChat(store, token, { id: 42, name: "Test" });
  await notifyOrder(store, lead, "same", site);
  assert.equal(sent.length, 0, "a repeated request says nothing");
  await notifyOrder(store, lead, "new", site);
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0].method, sent[0].body.chat_id, sent[0].body.parse_mode], ["sendMessage", 42, undefined]);
  assert.deepEqual(sent[0].body.reply_markup, { inline_keyboard: [[
    { text: "واتساب", url: "https://wa.me/212600000000" }, { text: "لوحة الطلبات", url: "https://example.com/admin" },
  ]] });
  await notifyOrder(store, lead, "corrected", "http://localhost:3000");
  assert.doesNotMatch(JSON.stringify(sent[1].body), /localhost/);
  delete process.env.TELEGRAM_BOT_TOKEN;
  await notifyOrder(store, lead, "new", site);
  assert.equal(sent.length, 2, "nothing without a bot");
});

test("a short failure is tried again, a lasting one is shown in the dashboard", async () => {
  await saveChat(store, token, { id: 42, name: "Test" });
  answers = ["offline"];
  await notifyOrder(store, lead, "new", site, 1);
  assert.equal(sent.length, 2);
  assert.equal((await linkedChat(store, token))?.failed, undefined);

  answers = [{ ok: false, error_code: 403, description: "Forbidden: bot was blocked by the user" }];
  await notifyOrder(store, lead, "new", site, 1);
  assert.equal(sent.length, 3, "no second try when it cannot help");
  assert.equal((await linkedChat(store, token))?.failed, true);
  assert.match(logged[0], /blocked/);

  await notifyOrder(store, lead, "new", site, 1);
  assert.equal((await linkedChat(store, token))?.failed, undefined, "cleared by the next success");
  answers = ["offline", "offline"];
  await notifyOrder(store, lead, "new", site, 1);
  assert.equal((await linkedChat(store, token))?.failed, true);
});

test("a problem with Telegram or the database never reaches the order", async () => {
  await saveChat(store, token, { id: 42, name: "Test" });
  const broken = { ...store, getSetting: async () => { throw new Error("offline"); } };
  await notifyOrder(broken, lead, "new", site, 1);
  answers = ["offline", "offline"];
  await notifyOrder({ ...store, setSetting: async () => { throw new Error("offline"); } }, lead, "new", site, 1);
  assert.equal(logged.length, 3);
});

test("only the person who used the dashboard's link is linked", async () => {
  const message = (id: number, text: string, type = "private") => ({ update_id: id, message: { text, chat: { id, type, first_name: "Test", last_name: "Owner" } } });
  answers = [{ ok: true, result: [message(1, "/start"), message(2, "/start other"), message(3, "/start secret", "group"), { update_id: 9 }] }];
  assert.equal(await findChat(token, "secret"), null);
  answers = [{ ok: true, result: [message(4, "/start secret"), message(5, "hello")] }];
  assert.deepEqual(await findChat(token, "secret"), { id: 4, name: "Test Owner" });
  await saveChat(store, token, { id: 4, name: "Test Owner" });
  assert.equal(await linkedChat(store, `999:${"y".repeat(35)}`), null, "another bot has to be linked again");
  await saveChat(store, token, null);
  assert.equal(await linkedChat(store, token), null);
});

test("a wrong token is refused", () => {
  for (const value of ["", "abc", "123:short", "TELEGRAM"]) assert.equal(readTelegramToken({ TELEGRAM_BOT_TOKEN: value } as unknown as NodeJS.ProcessEnv), null);
  assert.equal(readTelegramToken({ TELEGRAM_BOT_TOKEN: ` ${token}\n` } as unknown as NodeJS.ProcessEnv), token);
});
