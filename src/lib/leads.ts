import path from "node:path";
import { neon } from "@neondatabase/serverless";
import { fileStore, postgresStore, type LeadChange, type LeadStore, type NewLead } from "./lead-store.ts";

let store: LeadStore | null | undefined;

/** The orders shown in the dashboard. null when nothing can keep them: on Vercel without DATABASE_URL. */
export function getLeadStore(): LeadStore | null {
  if (store !== undefined) return store;
  const url = process.env.DATABASE_URL?.trim();
  if (url) {
    const sql = neon(url);
    // A limit on every query: without it, a customer would wait on a database that does not answer.
    store = postgresStore((text, params) =>
      sql.query(text, params, { fetchOptions: { cache: "no-store", signal: AbortSignal.timeout(6000) } }));
  } else if (process.env.VERCEL) {
    store = null;
  } else {
    store = fileStore(path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "leads.jsonl"));
  }
  return store;
}

/** Optional copy of each order elsewhere: a Google Sheet, Make, n8n, a CRM... */
async function saveToWebhook(url: string, lead: NewLead) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.LEAD_WEBHOOK_SECRET || undefined, lead: { ...lead, status: "new" } }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Webhook answered ${response.status}`);
  // Google Apps Script answers 200 even when it fails, so its body has to say ok.
  const body = await response.text();
  if (new URL(url).hostname === "script.google.com" || body.trimStart().startsWith("{")) {
    const parsed = JSON.parse(body) as { ok?: boolean };
    if (parsed.ok === false || (parsed.ok !== true && new URL(url).hostname === "script.google.com")) {
      throw new Error("Webhook refused the lead");
    }
  }
}

/** saved is true only if the order is really stored in at least one place. */
export async function saveLead(lead: NewLead): Promise<{ saved: boolean; change: LeadChange }> {
  const jobs: Promise<unknown>[] = [];
  let change: LeadChange = "new";
  const webhook = process.env.LEAD_WEBHOOK_URL?.trim();
  if (webhook) jobs.push(saveToWebhook(webhook, lead));
  const main = getLeadStore();
  if (main) jobs.push(main.save(lead).then((result) => { change = result; }));

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") console.error("[leads] not stored:", lead.id, String(result.reason));
  }
  if (jobs.length === 0) console.error("[leads] nowhere to store orders: set DATABASE_URL");
  return { saved: results.some((result) => result.status === "fulfilled"), change };
}
