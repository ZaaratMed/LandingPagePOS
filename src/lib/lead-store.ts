import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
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

export interface LeadStore {
  /** Sending the same id again corrects the order. It keeps its first date and its status. */
  save(lead: NewLead): Promise<void>;
  /** Newest first. */
  list(options: { status?: LeadStatus; offset?: number; limit: number }): Promise<Lead[]>;
  counts(): Promise<Record<LeadStatus, number>>;
  /** false when this order does not exist. */
  setStatus(id: string, status: LeadStatus): Promise<boolean>;
  /** Records one try at the dashboard password, and returns how many this visitor made in 15 minutes. */
  countAttempt(visitor: string): Promise<number>;
  forgetAttempts(visitor: string): Promise<void>;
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
      await query(
        `INSERT INTO leads (id, received_at, details) VALUES ($1, $2, $3::jsonb)
         ON CONFLICT (id) DO UPDATE SET details = EXCLUDED.details`,
        [id, receivedAt, JSON.stringify(details)],
      );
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
  const readAll = async (): Promise<Lead[]> => {
    const content = await readFile(file, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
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
    save: add,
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
  };
}
