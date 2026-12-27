/**
 * Business details, as given by the owner.
 *
 * Leave a value at `null` while it is unknown: the page then shows a dashed
 * [placeholder] (SHOW_PLACEHOLDERS=true) or nothing at all (SHOW_PLACEHOLDERS=false).
 * Nothing is ever guessed. `npm run preflight` lists what is still missing.
 */
export interface Localized {
  ar: string;
  fr: string;
}
export type Pending = Localized | null;

export const business = {
  /** Commercial name, shown in the header, footer, page titles. */
  name: { ar: "POSMARKO", fr: "POSMARKO" } as Pending,

  /** Extra towns counted as "Fès and nearby", lowercase, any spelling: ["sefrou", "صفرو"]. */
  nearbyTowns: [] as string[],

  /**
   * Shown under each item in "What's included".
   * Screen size, screen model and drawer dimensions are left out on purpose: the owner does not publish them.
   */
  specs: {
    printer: { ar: "طراز PRINTLY\u00A08811، ورق بعرض 80\u00A0ملم", fr: "Modèle PRINTLY\u00A08811, papier de 80\u00A0mm" } as Pending,
    software: { ar: "برنامج POSMARKO", fr: "Logiciel POSMARKO" } as Pending,
  },

  /** What the warranty covers and excludes. */
  warrantyTerms: {
    ar: "يشمل الضمان الباك كاملاً ويغطي الأعطاب التقنية. لا يغطي الكسر.",
    fr: "La garantie couvre le pack complet, en cas de panne technique. La casse n'est pas couverte.",
  } as Pending,
  /** Delivery cost and delay outside Fès. */
  deliveryTerms: null as Pending,
  /** One-time licence or subscription? A question many buyers ask. */
  softwareLicence: null as Pending,
};
