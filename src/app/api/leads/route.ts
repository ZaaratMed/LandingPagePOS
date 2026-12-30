import { after, NextResponse } from "next/server";
import { readEnv } from "@/config/env";
import { packs } from "@/config/offers";
import { dictionaries } from "@/content";
import { attributionParams } from "@/lib/attribution";
import { getLeadStore, saveLead } from "@/lib/leads";
import { notifyOrder } from "@/lib/telegram";
import type { NewLead } from "@/lib/lead-store";
import { serviceAreaFor, validateOrder, type Lang } from "@/lib/order";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BODY = 12_000;

/* Simple per-instance limit: enough to stop a script. Generous, because phones on one mobile network
   can share an address, and an order refused here is an order lost. */
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 40;
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const text = (value: unknown, max = 300) => (typeof value === "string" ? value.slice(0, max) : undefined);

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return NextResponse.json({ saved: false, error: "rate_limited" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return NextResponse.json({ saved: false, error: "too_large" }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ saved: false, error: "bad_request" }, { status: 400 });
  }

  // Hidden field that only bots fill in.
  if (body.website) return NextResponse.json({ saved: false }, { status: 200 });

  const { order, errors } = validateOrder(body);
  if (!order) return NextResponse.json({ saved: false, errors }, { status: 422 });

  const lang: Lang = body.lang === "fr" ? "fr" : "ar";
  const id = typeof body.id === "string" && UUID.test(body.id) ? body.id : crypto.randomUUID();
  const pack = packs[order.pack]; // price always comes from our own data, never from the browser
  const source = (body.attribution ?? {}) as Record<string, unknown>;

  const lead: NewLead = {
    id,
    receivedAt: new Date().toISOString(),
    name: order.name,
    phone: order.phone,
    city: order.city,
    serviceArea: serviceAreaFor(order.city),
    activityId: order.activity,
    activity: order.activity ? dictionaries.fr.activities.items[order.activity].name : "",
    packId: order.pack,
    pack: dictionaries.fr.packs[order.pack].name,
    price: pack.price,
    priceFrom: pack.priceFrom,
    message: order.message,
    lang,
    ...Object.fromEntries([...attributionParams, "landing", "referrer"].map((key) => [key, text(source[key])])),
    fbp: text(body.fbp, 100),
    fbc: text(body.fbc, 300),
  };
  const { saved, change } = await saveLead(lead);
  const store = getLeadStore();
  // Once the customer has their answer: a slow Telegram never makes them wait.
  if (saved && store) after(() => notifyOrder(store, lead, change, readEnv().SITE_URL));

  return NextResponse.json({ saved, id }, { status: saved ? 201 : 503 });
}
