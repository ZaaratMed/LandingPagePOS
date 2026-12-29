import { packs } from "../config/offers.ts";
import { reviewSummary } from "../config/reviews.ts";
import { formatMonths, formatPrice, type Lang } from "../lib/order.ts";
import { ar } from "./ar.ts";
import { fr, type Dictionary } from "./fr.ts";

export type { Dictionary };

function mapStrings<T>(value: T, change: (text: string) => string): T {
  if (typeof value === "string") return change(value) as T;
  if (Array.isArray(value)) return value.map((item) => mapStrings(item, change)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapStrings(item, change)])) as T;
  }
  return value;
}

/** French typography: curly apostrophes, a non-breaking space before ? ! : ; and inside « ». */
const frenchSpacing = (text: string) => text.replace(/'/g, "\u2019").replace(/ ([?!:;»])/g, "\u00A0$1").replace(/« /g, "«\u00A0");

function build(source: Dictionary, lang: Lang): Dictionary {
  const tokens: Record<string, string> = {
    occasionPrice: formatPrice(packs.occasion.price, lang),
    neufPrice: formatPrice(packs.neuf.price, lang),
    occasionWarranty: formatMonths(packs.occasion.warrantyMonths, lang),
    neufWarranty: formatMonths(packs.neuf.warrantyMonths, lang),
    reviewCount: String(reviewSummary.count),
  };
  return mapStrings(source, (text) => {
    const filled = text.replace(/\{(\w+)\}/g, (match, key: string) => tokens[key] ?? match);
    return lang === "fr" ? frenchSpacing(filled) : filled;
  });
}

export const dictionaries: Record<Lang, Dictionary> = { ar: build(ar, "ar"), fr: build(fr, "fr") };
