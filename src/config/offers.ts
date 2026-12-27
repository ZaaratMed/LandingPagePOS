/**
 * The two packs. This is the ONLY place where prices and warranty lengths live:
 * every text on the site, the order summary and the WhatsApp message read from here.
 */
export type PackId = "occasion" | "neuf";

export interface Pack {
  id: PackId;
  /** Price in MAD. */
  price: number;
  /** true when the price is a starting price ("À partir de"). */
  priceFrom: boolean;
  condition: "used" | "new";
  warrantyMonths: number;
}

export const packs: Record<PackId, Pack> = {
  occasion: { id: "occasion", price: 4200, priceFrom: false, condition: "used", warrantyMonths: 3 },
  neuf: { id: "neuf", price: 5200, priceFrom: true, condition: "new", warrantyMonths: 12 },
};

export const packOrder: PackId[] = ["occasion", "neuf"];

/** Pack selected when the page opens. An ad can override it with ?pack=occasion or ?pack=neuf. */
export const defaultPack: PackId = "neuf";

export function isPackId(value: unknown): value is PackId {
  return value === "occasion" || value === "neuf";
}

/** What both packs contain, in display order. Labels are in src/content. */
export const componentIds = ["screen", "printer", "drawer", "software"] as const;
export type ComponentId = (typeof componentIds)[number];

/** Kinds of business, in display order: the page, the order form and the lead check all read this list. */
export const activityIds = ["cafe", "restaurant", "snack", "minimarket", "grocery", "clothing", "cosmetics", "electronics", "other"] as const;
export type ActivityId = (typeof activityIds)[number];

export function isActivityId(value: unknown): value is ActivityId {
  return (activityIds as readonly unknown[]).includes(value);
}
