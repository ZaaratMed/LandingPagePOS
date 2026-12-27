import { isActivityId, isPackId, packs, type ActivityId, type PackId } from "../config/offers.ts";
import { business } from "../config/business.ts";

export type Lang = "ar" | "fr";

/* ---------- Formatting ---------- */

/** "4 200", with non-breaking spaces so a price never splits over two lines. */
export function formatAmount(amount: number): string {
  return String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
}

export function formatPrice(amount: number, lang: Lang): string {
  return `${formatAmount(amount)}\u00A0${lang === "ar" ? "درهم" : "DH"}`;
}

/** Price as it must be announced: a starting price always carries its "from". */
export function formatPackPrice(pack: PackId, lang: Lang): string {
  const { price, priceFrom } = packs[pack];
  const label = formatPrice(price, lang);
  if (!priceFrom) return label;
  return lang === "ar" ? `ابتداءً من ${label}` : `À partir de ${label}`;
}

/** Arabic changes the noun with the number: 3 أشهر but 12 شهراً. */
export function formatMonths(months: number, lang: Lang): string {
  if (lang === "fr") return `${months}\u00A0mois`;
  if (months === 1) return "شهر واحد";
  if (months === 2) return "شهران";
  return `${months}\u00A0${months <= 10 ? "أشهر" : "شهراً"}`;
}

/* ---------- Validation (shared by the form and the server) ---------- */

export interface OrderInput {
  name: string;
  phone: string;
  city: string;
  activity: string;
  pack: string;
  message?: string;
}

export interface Order {
  name: string;
  phone: string;
  city: string;
  activity: ActivityId;
  pack: PackId;
  message: string;
}

export type OrderField = "name" | "phone" | "city" | "activity" | "pack" | "message";
export type OrderErrors = Partial<Record<OrderField, "required" | "invalid" | "tooLong">>;

const toLatinDigits = (value: string) =>
  value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

/**
 * Accepts Moroccan numbers however people type them (06…, +212 6…, 00212…, Arabic digits)
 * and foreign numbers written with their country code. Returns +212XXXXXXXXX, or null.
 */
export function normalizePhone(raw: string): string | null {
  let value = toLatinDigits(raw).replace(/[\s.\-()/\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
  if (value.startsWith("00")) value = `+${value.slice(2)}`;
  if (/^212[5-8]\d{8}$/.test(value)) value = `+${value}`;
  if (/^0[5-8]\d{8}$/.test(value)) value = `+212${value.slice(1)}`;
  if (/^\+2120[5-8]\d{8}$/.test(value)) value = `+212${value.slice(5)}`;
  if (value.startsWith("+212")) return /^\+212[5-8]\d{8}$/.test(value) ? value : null;
  return /^\+[1-9]\d{7,14}$/.test(value) ? value : null;
}

const clean = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

export function validateOrder(input: Partial<Record<OrderField, unknown>>): { order: Order | null; errors: OrderErrors } {
  const errors: OrderErrors = {};
  const name = clean(input.name);
  const phoneRaw = clean(input.phone);
  const city = clean(input.city);
  const message = typeof input.message === "string" ? input.message.trim() : "";

  if (!name) errors.name = "required";
  else if (name.length < 2 || !/\p{L}/u.test(name)) errors.name = "invalid";
  else if (name.length > 80) errors.name = "tooLong";

  const phone = normalizePhone(phoneRaw);
  if (!phoneRaw) errors.phone = "required";
  else if (!phone) errors.phone = "invalid";

  if (!city) errors.city = "required";
  else if (city.length < 2 || !/\p{L}/u.test(city)) errors.city = "invalid";
  else if (city.length > 60) errors.city = "tooLong";

  if (!input.activity) errors.activity = "required";
  else if (!isActivityId(input.activity)) errors.activity = "invalid";

  if (!isPackId(input.pack)) errors.pack = "required";
  if (message.length > 500) errors.message = "tooLong";

  if (Object.keys(errors).length > 0) return { order: null, errors };
  return {
    order: { name, phone: phone!, city, activity: input.activity as ActivityId, pack: input.pack as PackId, message },
    errors,
  };
}

/* ---------- Service area ---------- */

export type ServiceArea = "fes" | "remote";

const normalizeTown = (value: string) =>
  value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}]+/gu, " ")
    .trim();

/** On-site installation in Fès and the towns listed in business.ts, remote help elsewhere. */
export function serviceAreaFor(city: string, nearbyTowns: string[] = business.nearbyTowns): ServiceArea | null {
  const town = normalizeTown(city);
  if (town.length < 2) return null;
  const local = ["fes", "fez", "فاس", ...nearbyTowns.map(normalizeTown)];
  return local.some((name) => town === name || town.startsWith(`${name} `)) ? "fes" : "remote";
}

/* ---------- WhatsApp ---------- */

/** Returns digits ready for wa.me, or null when the number is missing or still a placeholder. */
export function parseWhatsAppNumber(raw: string | undefined): string | null {
  if (!raw || /[^\d\s+().-]/.test(raw)) return null;
  const phone = normalizePhone(raw) ?? normalizePhone(`+${raw.trim()}`);
  return phone ? phone.slice(1) : null;
}

const packLabels: Record<PackId, Record<Lang, string>> = {
  occasion: { ar: "باك مستعمل", fr: "Pack Occasion" },
  neuf: { ar: "باك جديد", fr: "Pack Neuf" },
};

export function packLabel(pack: PackId, lang: Lang): string {
  return packLabels[pack][lang];
}

/*
 * The message is plain text, so nothing isolates numbers inside Arabic lines. Two forms break there:
 * "5 200" is shown as "200 5", and "+212…" is shown with its plus sign at the wrong end.
 * Hence: amounts without a separator, Moroccan numbers as 06…, and a left-to-right mark before other "+".
 */
const messagePrice = (pack: PackId, lang: Lang) =>
  formatPackPrice(pack, lang).replace(/(\d)\u00A0(?=\d)/g, "$1").replace(/\u00A0/g, " ");
const messagePhone = (phone: string) => (phone.startsWith("+212") ? `0${phone.slice(4)}` : `\u200E${phone}`);

export function buildWhatsAppMessage(order: Order, activityLabel: string, lang: Lang): string {
  const pack = packLabel(order.pack, lang);
  const price = messagePrice(order.pack, lang);
  const phone = messagePhone(order.phone);
  const lines =
    lang === "ar"
      ? [
          "السلام عليكم، أريد طلب:",
          "",
          `الباك: ${pack}`,
          `السعر: ${price}`,
          `الاسم: ${order.name}`,
          `الهاتف: ${phone}`,
          `المدينة: ${order.city}`,
          `النشاط: ${activityLabel}`,
          ...(order.message ? [`ملاحظة: ${order.message}`] : []),
          "",
          "المرجو الاتصال بي لتأكيد طلبي.",
        ]
      : [
          "Bonjour, je souhaite commander :",
          "",
          `Pack : ${pack}`,
          `Prix : ${price}`,
          `Nom : ${order.name}`,
          `Téléphone : ${phone}`,
          `Ville : ${order.city}`,
          `Activité : ${activityLabel}`,
          ...(order.message ? [`Message : ${order.message}`] : []),
          "",
          "Merci de me contacter pour confirmer ma commande.",
        ];
  return lines.join("\n");
}

export function whatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
