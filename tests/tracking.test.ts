import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { parseAttribution } from "../src/lib/attribution.ts";
import * as tracking from "../src/lib/tracking.ts";

const calls: unknown[][] = [];
const win: { fbq?: (...args: unknown[]) => void; posPixelQueue?: unknown[][] } = {};
(globalThis as unknown as { window: object }).window = win;

test("ViewContent is sent once, and kept if the Pixel is not loaded yet", () => {
  tracking.trackViewContent(["occasion", "neuf"]);
  tracking.trackViewContent(["occasion", "neuf"]);
  assert.deepEqual(win.posPixelQueue?.map((args) => args.slice(0, 2)), [["track", "ViewContent"]]);
  win.fbq = (...args) => void calls.push(args);
});

test("Lead is sent only for a saved request, once, with its id", () => {
  calls.length = 0;
  assert.equal(tracking.trackLead({ saved: false, id: "a" }, "neuf"), false);
  assert.equal(calls.length, 0);
  assert.equal(tracking.trackLead({ saved: true, id: "a" }, "neuf"), true);
  assert.equal(tracking.trackLead({ saved: true, id: "a" }, "neuf"), false);
  assert.equal(calls.length, 1);
  assert.deepEqual([calls[0][0], calls[0][1], calls[0][3]], ["track", "Lead", { eventID: "a" }]);
});

test("opening WhatsApp is a custom event, never a conversion", () => {
  calls.length = 0;
  tracking.trackOpenWhatsApp("neuf");
  assert.deepEqual(calls.map((call) => call.slice(0, 2)), [["trackCustom", "OpenWhatsApp"]]);
});

test("no code path can send Purchase", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file));
  assert.ok(files.length > 10);
  for (const file of files) assert.doesNotMatch(readFileSync(`src/${file}`, "utf8"), /["'`]Purchase["'`]/, file);
});

test("campaign parameters are read, everything else ignored", () => {
  assert.deepEqual(parseAttribution("?utm_source=facebook&utm_campaign=caisse%20fes&fbclid=abc&pack=neuf&utm_term="),
    { utm_source: "facebook", utm_campaign: "caisse fes", fbclid: "abc" });
});
