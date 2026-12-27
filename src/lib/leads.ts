import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/**
 * Where leads are kept. Two independent destinations; one success is enough:
 *   1. LEAD_WEBHOOK_URL: a Google Sheet, Make, n8n, a CRM...
 *   2. .data/leads.jsonl: a local file, on your computer or your own server.
 *      Skipped on Vercel, where written files disappear.
 */
export type LeadRecord = Record<string, unknown> & { id: string };

async function saveToFile(lead: LeadRecord) {
  const directory = path.join(/* turbopackIgnore: true */ process.cwd(), ".data");
  await mkdir(directory, { recursive: true });
  await appendFile(path.join(directory, "leads.jsonl"), `${JSON.stringify(lead)}\n`, "utf8");
}

async function saveToWebhook(url: string, lead: LeadRecord) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.LEAD_WEBHOOK_SECRET || undefined, lead }),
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

/** true only if at least one destination really stored the lead. */
export async function saveLead(lead: LeadRecord): Promise<boolean> {
  const jobs: Promise<void>[] = [];
  const webhook = process.env.LEAD_WEBHOOK_URL?.trim();
  if (webhook) jobs.push(saveToWebhook(webhook, lead));
  if (!process.env.VERCEL) jobs.push(saveToFile(lead));

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") console.error("[leads] not stored:", lead.id, String(result.reason));
  }
  if (jobs.length === 0) console.error("[leads] no destination configured: set LEAD_WEBHOOK_URL");
  return results.some((result) => result.status === "fulfilled");
}
