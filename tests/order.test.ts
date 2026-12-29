import { readEnv } from "../src/config/env.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { packs } from "../src/config/offers.ts";
import { reviews } from "../src/config/reviews.ts";
import { dictionaries } from "../src/content/index.ts";
import { formatMonths, formatPackPrice, formatPhone, normalizePhone, serviceAreaFor, validateOrder } from "../src/lib/order.ts";

const plain = (value: string) => value.replace(/\u00A0/g, " ");
const valid = { name: "Test Client", phone: "0612345678", city: "Fès", activity: "grocery", pack: "neuf" };

test("prices and warranties match the business offer", () => {
  assert.deepEqual([packs.occasion.price, packs.occasion.warrantyMonths, packs.occasion.condition], [4200, 3, "used"]);
  assert.deepEqual([packs.neuf.price, packs.neuf.warrantyMonths, packs.neuf.condition], [5200, 12, "new"]);
  assert.equal(plain(formatPackPrice("occasion", "fr")), "4 200 DH");
  assert.equal(plain(formatPackPrice("neuf", "fr")), "À partir de 5 200 DH");
  assert.equal(plain(formatPackPrice("occasion", "ar")), "4 200 درهم");
  assert.equal(plain(formatPackPrice("neuf", "ar")), "ابتداءً من 5 200 درهم");
  assert.equal(plain(formatMonths(3, "ar")), "3 أشهر");
  assert.equal(plain(formatMonths(12, "ar")), "12 شهراً");
});

test("phone numbers are accepted however people type them", () => {
  for (const input of ["0612345678", "06 12 34 56 78", "+212 612-345678", "00212612345678", "212612345678", "+212 0612345678", "٠٦١٢٣٤٥٦٧٨"])
    assert.equal(normalizePhone(input), "+212612345678", input);
  assert.equal(normalizePhone("0535123456"), "+212535123456");
  assert.equal(normalizePhone("+33 6 12 34 56 78"), "+33612345678");
  for (const input of ["", "061234567", "06123456789", "0112345678", "abc", "12345678", "+2126123"])
    assert.equal(normalizePhone(input), null, input);
});

test("saved numbers are shown the way people read them", () => {
  assert.equal(plain(formatPhone("+212612345678")), "06 12 34 56 78");
  assert.equal(formatPhone("+33612345678"), "+33612345678");
});

test("the form no longer mentions WhatsApp", () => {
  for (const lang of ["ar", "fr"] as const) assert.doesNotMatch(JSON.stringify(dictionaries[lang]), /whats ?app|واتساب/i);
});

test("form validation reports each missing or wrong field", () => {
  assert.deepEqual(validateOrder({}).errors, { name: "required", phone: "required", city: "required", pack: "required" });
  assert.deepEqual(validateOrder({ ...valid, name: "7", phone: "123", city: "9", message: "x".repeat(501) }).errors,
    { name: "invalid", phone: "invalid", city: "invalid", message: "tooLong" });
  // The activity is optional: a missing or unknown one never blocks an order.
  for (const activity of ["cafe", "restaurant", "snack"]) assert.equal(validateOrder({ ...valid, activity }).order?.activity, activity);
  for (const activity of [undefined, null, "", "bank"]) assert.equal(validateOrder({ ...valid, activity }).order?.activity, null);
  const { order, errors } = validateOrder({ ...valid, name: "  Test   Client " });
  assert.deepEqual(errors, {});
  assert.equal(order?.name, "Test Client");
  assert.equal(order?.phone, "+212612345678");
});

test("Fès gets on-site service, other cities remote service", () => {
  for (const city of ["Fès", "fes", "FEZ", "فاس", "Fès Ville nouvelle"]) assert.equal(serviceAreaFor(city), "fes", city);
  for (const city of ["Casablanca", "الرباط", "Fesdis"]) assert.equal(serviceAreaFor(city), "remote", city);
  assert.equal(serviceAreaFor("صفرو", ["صفرو"]), "fes");
  assert.equal(serviceAreaFor(""), null);
});

test("the site address comes from SITE_URL, else from Vercel", () => {
  const url = (env: Record<string, string>) => readEnv(env as unknown as NodeJS.ProcessEnv).SITE_URL;
  assert.equal(url({ SITE_URL: "https://example.com/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" }), "https://example.com");
  assert.equal(url({ VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" }), "https://x.vercel.app");
  assert.equal(url({}), "http://localhost:3000");
});

test("every review can be traced to its author on Google", () => {
  const all = [...reviews.ar, ...reviews.fr];
  assert.equal(new Set(all.map((review) => review.profile)).size, all.length);
  for (const { author, text, profile } of all) {
    assert.ok(author.trim() && text.trim());
    assert.match(profile, /^https:\/\/www\.google\.com\/maps\/contrib\/\d+\/reviews$/);
  }
});

test("both languages are complete, with no unfilled token and consistent prices", () => {
  const leaves = (value: unknown, path = ""): [string, string][] =>
    typeof value === "string" ? [[path, value]] : Object.entries(value as object).flatMap(([key, item]) => leaves(item, `${path}.${key}`));
  const fr = leaves(dictionaries.fr), ar = leaves(dictionaries.ar);
  assert.deepEqual(ar.map(([key]) => key), fr.map(([key]) => key));
  const arabic = /[\u0600-\u06FF]/;
  for (const [key, value] of [...fr, ...ar]) assert.ok(value.trim() && !/[{}]/.test(value), key);
  for (const [key, value] of fr) assert.ok(!arabic.test(value), `Arabic in fr${key}`);
  for (const [key, value] of ar) if (!key.endsWith(".pending") || !/^[a-zA-Z]+$/.test(value)) assert.ok(arabic.test(value), `No Arabic in ar${key}: ${value}`);
  const numbers = (list: [string, string][]) => list.map(([key, value]) => [key, (value.match(/\d[\d\u00A0]*\d|\d/g) ?? []).sort()]);
  assert.deepEqual(numbers(ar), numbers(fr));
});
