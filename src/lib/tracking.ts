import type { PackId } from "../config/offers.ts";

/**
 * Meta Pixel and dataLayer events.
 *
 *   ViewContent   once per page load, when the packs are on screen.
 *   Lead          once per request, ONLY after the server confirmed it saved the lead.
 *   Purchase      does not exist here on purpose. Nothing on this page proves a sale:
 *                 a WhatsApp click is not a purchase. Record it when the sale is confirmed
 *                 (see the tracking section of README.md).
 *
 * Custom events (not conversions): SelectPack, OpenOrderForm, OpenWhatsApp.
 * No name, phone number or message is ever sent to these tools.
 */
type StandardEvent = "ViewContent" | "Lead";
type CustomEvent = "SelectPack" | "OpenOrderForm" | "OpenWhatsApp";
type Params = Record<string, string | number | string[]>;

interface TrackingWindow {
  fbq?: (...args: unknown[]) => void;
  /** Events that happened before the Pixel script was ready. MetaPixel.tsx replays them. */
  posPixelQueue?: unknown[][];
  dataLayer?: unknown[];
}

const target = (): TrackingWindow | null =>
  typeof window === "undefined" ? null : (window as unknown as TrackingWindow);

function send(method: "track" | "trackCustom", event: string, params: Params, eventId?: string) {
  const win = target();
  if (!win) return;
  (win.dataLayer ??= []).push({ event, ...params, ...(eventId ? { event_id: eventId } : {}) });
  const args = eventId ? [method, event, params, { eventID: eventId }] : [method, event, params];
  if (win.fbq) win.fbq(...args);
  else (win.posPixelQueue ??= []).push(args);
}

const track = (event: StandardEvent, params: Params, eventId?: string) => send("track", event, params, eventId);
const trackCustom = (event: CustomEvent, params: Params) => send("trackCustom", event, params);

const contentId = (pack: PackId) => `pack-${pack}`;

let viewSent = false;
export function trackViewContent(packs: PackId[]) {
  if (viewSent) return;
  viewSent = true;
  track("ViewContent", { content_type: "product", content_ids: packs.map(contentId), content_name: "POS packs" });
}

const sentLeads = new Set<string>();
/** Call with the server's answer. Anything other than a confirmed save sends nothing. */
export function trackLead(result: { saved: boolean; id: string }, pack: PackId): boolean {
  if (!result.saved || sentLeads.has(result.id)) return false;
  sentLeads.add(result.id);
  track("Lead", { content_type: "product", content_ids: [contentId(pack)], content_name: contentId(pack) }, result.id);
  return true;
}

export const trackSelectPack = (pack: PackId, source: string) => trackCustom("SelectPack", { pack: contentId(pack), source });
export const trackOpenForm = (pack: PackId, source: string) => trackCustom("OpenOrderForm", { pack: contentId(pack), source });
export const trackOpenWhatsApp = (pack: PackId) => trackCustom("OpenWhatsApp", { pack: contentId(pack) });
