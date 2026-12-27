/** Remembers which ad brought the visitor, so each saved lead carries its campaign. */
const KEY = "pos.attribution";
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
export const attributionParams = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "fbclid",
] as const;

export type Attribution = Partial<Record<(typeof attributionParams)[number] | "landing" | "referrer", string>>;

/** Pure part: the campaign values present in a query string, trimmed to a sane length. */
export function parseAttribution(search: string): Attribution {
  const query = new URLSearchParams(search);
  const found: Attribution = {};
  for (const name of attributionParams) {
    const value = query.get(name)?.trim();
    if (value) found[name] = value.slice(0, 300);
  }
  return found;
}

export function captureAttribution() {
  const found = parseAttribution(window.location.search);
  if (Object.keys(found).length === 0) return; // direct visit: keep the last known campaign
  const value: Attribution = {
    ...found,
    landing: window.location.pathname,
    ...(document.referrer ? { referrer: document.referrer.slice(0, 300) } : {}),
  };
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), value }));
  } catch {
    // Storage can be blocked in private or in-app browsers. The URL still holds the values.
  }
}

export function readAttribution(): Attribution {
  const fromUrl = parseAttribution(window.location.search);
  if (Object.keys(fromUrl).length > 0) return { ...fromUrl, landing: window.location.pathname };
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null") as { at: number; value: Attribution } | null;
    if (stored && Date.now() - stored.at < MAX_AGE) return stored.value;
  } catch {
    // Ignore unreadable storage.
  }
  return {};
}

/** Pixel cookies, kept with the lead so a confirmed sale can be matched to its ad later. */
export function readMetaCookies(): { fbp?: string; fbc?: string } {
  const read = (name: string) => document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))?.[1];
  const fbp = read("_fbp");
  const fbc = read("_fbc");
  return { ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}) };
}
