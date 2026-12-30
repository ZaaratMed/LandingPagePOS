import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { createSession, isPassword, isSession, readAdminPassword, SESSION_SECONDS, visitorId } from "../src/lib/admin-session.ts";
import { fileStore, postgresStore, type LeadStore, type NewLead } from "../src/lib/lead-store.ts";

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const lead = (n: number, more: Partial<NewLead> = {}): NewLead => ({
  id: id(n), receivedAt: new Date(Date.UTC(2026, 0, 1, 10, n)).toISOString(), name: "أحمد O'Neil; DROP TABLE leads", phone: "+212600000000",
  city: "Fès", serviceArea: "fes", packId: "neuf", pack: "Pack Neuf", price: 5200, priceFrom: true, activityId: null, activity: "",
  message: 'ligne 1\nligne "2"', lang: "ar", ...more,
});

/** The same promises, whichever way orders are kept. */
async function check(store: LeadStore) {
  assert.deepEqual(await store.counts(), { new: 0, called: 0, confirmed: 0, cancelled: 0 });
  assert.deepEqual(await store.list({ limit: 10 }), []);
  for (const n of [1, 3, 2]) assert.equal(await store.save(lead(n)), "new");

  const all = await store.list({ limit: 10 });
  assert.deepEqual(all.map((item) => item.id), [id(3), id(2), id(1)], "newest first");
  assert.deepEqual(all[2], { ...lead(1), status: "new" }, "nothing lost or changed");
  assert.deepEqual((await store.list({ limit: 1, offset: 1 })).map((item) => item.id), [id(2)]);

  assert.equal(await store.setStatus(id(1), "called"), true);
  assert.equal(await store.setStatus(id(9), "called"), false, "unknown order");
  // The customer corrects their number afterwards.
  const corrected = lead(1, { phone: "+212611111111", receivedAt: new Date(Date.UTC(2026, 5, 1)).toISOString() });
  assert.equal(await store.save(corrected), "corrected");
  assert.equal(await store.save(corrected), "same", "sent twice by a slow connection");
  assert.deepEqual(await store.list({ status: "called", limit: 10 }), [{ ...lead(1, { phone: "+212611111111" }), status: "called" }]);
  assert.deepEqual(await store.counts(), { new: 2, called: 1, confirmed: 0, cancelled: 0 });

  assert.deepEqual([await store.countAttempt("a"), await store.countAttempt("a"), await store.countAttempt("b")], [1, 2, 1]);
  await store.forgetAttempts("a");
  assert.equal(await store.countAttempt("a"), 1);

  assert.equal(await store.getSetting("x"), null);
  await store.setSetting("x", "1");
  await store.setSetting("x", "2'");
  await store.setSetting("y", "3");
  assert.deepEqual([await store.getSetting("x"), await store.getSetting("y")], ["2'", "3"]);
  await store.setSetting("x", null);
  assert.deepEqual([await store.getSetting("x"), await store.getSetting("y")], [null, "3"]);
}

test("orders are kept in PostgreSQL", async () => {
  const db = new PGlite();
  try {
    await check(postgresStore(async (text, params) => (await db.query<Record<string, unknown>>(text, params)).rows));
  } finally {
    await db.close();
  }
});

test("two first orders at the same time are both kept", async () => {
  const db = new PGlite();
  try {
    const store = postgresStore(async (text, params) => (await db.query<Record<string, unknown>>(text, params)).rows);
    await Promise.all([store.save(lead(1)), store.save(lead(2))]);
    assert.equal((await store.list({ limit: 10 })).length, 2);
  } finally {
    await db.close();
  }
});

test("a database failure is reported, never hidden", async () => {
  const store = postgresStore(async () => { throw new Error("offline"); });
  await assert.rejects(store.save(lead(1)), /offline/);
});

test("orders are kept in a file when there is no database", async () => {
  const folder = await mkdtemp(path.join(tmpdir(), "leads-"));
  try {
    await check(fileStore(path.join(folder, "data", "leads.jsonl")));
  } finally {
    await rm(folder, { recursive: true });
  }
});

test("the dashboard opens only with the right password", () => {
  const env = (ADMIN_PASSWORD?: string) => readAdminPassword({ ADMIN_PASSWORD } as unknown as NodeJS.ProcessEnv);
  for (const value of [undefined, "", "short", "           "]) assert.equal(env(value), null);
  const password = env("a long test phrase")!;
  assert.equal(isPassword("a long test phrase", password), true);
  for (const typed of ["", "a long test phras", "A long test phrase"]) assert.equal(isPassword(typed, password), false);

  const now = Date.now();
  const cookie = createSession(password, now);
  assert.equal(isSession(cookie, password, now), true);
  assert.equal(isSession(cookie, password, now + SESSION_SECONDS * 1000), false, "expired");
  assert.equal(isSession(cookie, "another long phrase", now), false, "password changed");
  const [end, signature] = cookie.split(".");
  for (const forged of [undefined, "", ".", end, `${end}.`, `${Number(end) + 1}.${signature}`, `${end}.${signature}.x`, `${end}.${visitorId("1", password)}`])
    assert.equal(isSession(forged, password, now), false, String(forged));
});

test("every dashboard entry checks the sign-in on the server", async () => {
  const folder = "src/app/(admin)/admin";
  assert.match(await readFile(`${folder}/page.tsx`, "utf8"), /if \(!\(await isSignedIn\(\)\)\) return/);
  const actions = await readFile(`${folder}/actions.ts`, "utf8");
  const names = [...actions.matchAll(/export async function (\w+)/g)].map((match) => match[1]);
  assert.ok(names.includes("changeStatus") && names.includes("linkTelegram"));
  for (const name of names.filter((item) => item !== "login" && item !== "logout"))
    assert.match(actions, new RegExp(`function ${name}\\([^)]*\\)[^{]*\\{\\s+if \\(!\\(await isSignedIn\\(\\)\\)\\) redirect`), name);
  assert.doesNotMatch(await readFile(`${folder}/layout.tsx`, "utf8"), /<MetaPixel|RootShell/);
});
