import { appendFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { ActivityId, PackId } from "../config/offers.ts";
import type { Lang, ServiceArea } from "./order.ts";

/**
 * Where orders are kept for the dashboard (/admin):
 *   - PostgreSQL when DATABASE_URL is set. Required on Vercel, where written files disappear.
 *   - .data/leads.jsonl otherwise: your computer, or your own server.
 * Both behave the same way, checked by tests/leads.test.ts.
 */
export const leadStatuses = ["new", "called", "confirmed", "cancelled"] as const;
export type LeadStatus = (typeof leadStatuses)[number];
export const isLeadStatus = (value: unknown): value is LeadStatus => leadStatuses.includes(value as LeadStatus);

/** What the customer sent, plus the campaign that brought them. */
export interface LeadDetails {
  name: string;
  phone: string;
  city: string;
  serviceArea: ServiceArea | null;
  packId: PackId;
  pack: string;
  price: number;
  priceFrom: boolean;
  activityId: ActivityId | null;
  activity: string;
  message: string;
  lang: Lang;
  utm_source?: string;
  utm_campaign?: string;
  fbclid?: string;
  [extra: string]: unknown;
}
export type NewLead = LeadDetails & { id: string; receivedAt: string };
export type Lead = NewLead & { status: LeadStatus };

/** "same": the customer's phone sent an order again that was already stored. */
export type LeadChange = "new" | "corrected" | "same";

export interface LeadStore {
  /** Sending the same id again corrects the order. It keeps its first date and its status. */
  save(lead: NewLead): Promise<LeadChange>;
  /** Newest first. */
  list(options: { status?: LeadStatus; offset?: number; limit: number }): Promise<Lead[]>;
  counts(): Promise<Record<LeadStatus, number>>;
  /** false when this order does not exist. */
  setStatus(id: string, status: LeadStatus): Promise<boolean>;
  /** Records one try at the dashboard password, and returns how many this visitor made in 15 minutes. */
  countAttempt(visitor: string): Promise<number>;
  forgetAttempts(visitor: string): Promise<void>;
  /** Small values the dashboard keeps, such as the Telegram chat to notify. null removes one. */
  getSetting(name: string): Promise<string | null>;
  setSetting(name: string, value: string | null): Promise<void>;
}

const noLeads = (): Record<LeadStatus, number> => ({ new: 0, called: 0, confirmed: 0, cancelled: 0 });

/* ---------- PostgreSQL ---------- */

export type Query = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;

const TABLES = [
  `CREATE TABLE IF NOT EXISTS leads (
     id uuid PRIMARY KEY,
     received_at timestamptz NOT NULL,
     status text NOT NULL DEFAULT 'new',
     details jsonb NOT NULL
   )`,
  "CREATE INDEX IF NOT EXISTS leads_received_at ON leads (received_at DESC)",
  "CREATE TABLE IF NOT EXISTS login_attempts (visitor text NOT NULL, at timestamptz NOT NULL DEFAULT now())",
  "CREATE TABLE IF NOT EXISTS settings (name text PRIMARY KEY, value text NOT NULL)",
];

export function postgresStore(run: Query): LeadStore {
  /** The tables are created the first time they are missing, so there is no setup step to forget. */
  const query: Query = async (text, params) => {
    try {
      return await run(text, params);
    } catch (error) {
      if ((error as { code?: string }).code !== "42P01") throw error; // 42P01: table does not exist
      for (const table of TABLES) {
        // Two first orders at the same second can both create it. The retry below settles it.
        await run(table).catch((reason: unknown) => console.error("[leads] table:", String(reason)));
      }
      return run(text, params);
    }
  };

  return {
    async save({ id, receivedAt, ...details }) {
      // xmax is 0 on a row that has just been inserted. No row comes back when nothing changed.
      const [row] = await query(
        `INSERT INTO leads (id, received_at, details) VALUES ($1, $2, $3::jsonb)
         ON CONFLICT (id) DO UPDATE SET details = EXCLUDED.details WHERE leads.details IS DISTINCT FROM EXCLUDED.details
         RETURNING (xmax = 0) AS created`,
        [id, receivedAt, JSON.stringify(details)],
      );
      return !row ? "same" : row.created ? "new" : "corrected";
    },
    async list({ status, offset = 0, limit }) {
      const rows = await query(
        `SELECT id, received_at, status, details FROM leads WHERE ($1::text IS NULL OR status = $1)
         ORDER BY received_at DESC, id LIMIT $2 OFFSET $3`,
        [status ?? null, limit, offset],
      );
      return rows.map((row) => ({
        ...(row.details as LeadDetails),
        id: String(row.id),
        receivedAt: new Date(row.received_at as string | Date).toISOString(),
        status: row.status as LeadStatus,
      }));
    },
    async counts() {
      const total = noLeads();
      for (const row of await query("SELECT status, count(*)::int AS total FROM leads GROUP BY status")) {
        if (isLeadStatus(row.status)) total[row.status] = Number(row.total);
      }
      return total;
    },
    async setStatus(id, status) {
      return (await query("UPDATE leads SET status = $2 WHERE id = $1 RETURNING id", [id, status])).length > 0;
    },
    async countAttempt(visitor) {
      await query("DELETE FROM login_attempts WHERE at < now() - interval '15 minutes'");
      await query("INSERT INTO login_attempts (visitor) VALUES ($1)", [visitor]);
      const [row] = await query("SELECT count(*)::int AS total FROM login_attempts WHERE visitor = $1", [visitor]);
      return Number(row.total);
    },
    async forgetAttempts(visitor) {
      await query("DELETE FROM login_attempts WHERE visitor = $1", [visitor]);
    },
    async getSetting(name) {
      const [row] = await query("SELECT value FROM settings WHERE name = $1", [name]);
      return row ? String(row.value) : null;
    },
    async setSetting(name, value) {
      if (value === null) await query("DELETE FROM settings WHERE name = $1", [name]);
      else await query("INSERT INTO settings (name, value) VALUES ($1, $2) ON CONFLICT (name) DO UPDATE SET value = EXCLUDED.value", [name, value]);
    },
  };
}

/* ---------- Local file ---------- */

const WINDOW = 15 * 60 * 1000;
const attempts = new Map<string, number[]>();

/** Lines are only ever added: an order, a correction ("same id"), or { id, status }. */
export function fileStore(file: string): LeadStore {
  const add = async (line: object) => {
    await mkdir(path.dirname(file), { recursive: true });
    await appendFile(file, `${JSON.stringify(line)}\n`, "utf8");
  };
  const read = (name: string) =>
    readFile(name, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
  const settingsFile = path.join(path.dirname(file), "settings.json");
  const settings = async () => JSON.parse((await read(settingsFile)) || "{}") as Record<string, string>;
  const readAll = async (): Promise<Lead[]> => {
    const content = await read(file);
    const leads = new Map<string, Lead>();
    for (const line of content.split("\n")) {
      if (!line.trim()) continue;
      const change = JSON.parse(line) as NewLead & { status?: LeadStatus };
      const known = leads.get(change.id);
      leads.set(change.id, {
        ...known,
        ...change,
        status: change.status ?? known?.status ?? "new",
        receivedAt: known?.receivedAt ?? change.receivedAt,
      });
    }
    return [...leads.values()].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt) || a.id.localeCompare(b.id));
  };

  return {
    async save(lead) {
      const known = (await readAll()).find((item) => item.id === lead.id);
      const next = JSON.parse(JSON.stringify(lead)) as NewLead;
      if (known && isDeepStrictEqual({ ...next, receivedAt: known.receivedAt, status: known.status }, known)) return "same";
      await add(lead);
      return known ? "corrected" : "new";
    },
    async list({ status, offset = 0, limit }) {
      return (await readAll()).filter((lead) => !status || lead.status === status).slice(offset, offset + limit);
    },
    async counts() {
      const total = noLeads();
      for (const lead of await readAll()) total[lead.status] += 1;
      return total;
    },
    async setStatus(id, status) {
      if (!(await readAll()).some((lead) => lead.id === id)) return false;
      await add({ id, status });
      return true;
    },
    async countAttempt(visitor) {
      const recent = (attempts.get(visitor) ?? []).filter((time) => Date.now() - time < WINDOW);
      attempts.set(visitor, [...recent, Date.now()]);
      return recent.length + 1;
    },
    async forgetAttempts(visitor) {
      attempts.delete(visitor);
    },
    async getSetting(name) {
      return (await settings())[name] ?? null;
    },
    async setSetting(name, value) {
      const all = await settings();
      if (value === null) delete all[name];
      else all[name] = value;
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(settingsFile, JSON.stringify(all), "utf8");
    },
  };
}
