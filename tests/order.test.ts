import { readEnv } from "../src/config/env.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { packs } from "../src/config/offers.ts";
import { dictionaries } from "../src/content/index.ts";
import {
  buildWhatsAppMessage, formatMonths, formatPackPrice, normalizePhone, parseWhatsAppNumber,
  serviceAreaFor, validateOrder, whatsAppUrl,
} from "../src/lib/order.ts";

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

test("form validation reports each missing or wrong field", () => {
  assert.deepEqual(validateOrder({}).errors, { name: "required", phone: "required", city: "required", activity: "required", pack: "required" });
  assert.deepEqual(validateOrder({ ...valid, name: "7", phone: "123", city: "9", activity: "bank", message: "x".repeat(501) }).errors,
    { name: "invalid", phone: "invalid", city: "invalid", activity: "invalid", message: "tooLong" });
  for (const activity of ["cafe", "restaurant", "snack"]) assert.equal(validateOrder({ ...valid, activity }).order?.activity, activity);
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

test("WhatsApp message carries every detail in both languages", () => {
  const { order } = validateOrder(valid);
  assert.equal(buildWhatsAppMessage(order!, "Épicerie", "fr"), [
    "Bonjour, je souhaite commander :", "", "Pack : Pack Neuf", "Prix : À partir de 5200 DH", "Nom : Test Client",
    "Téléphone : 0612345678", "Ville : Fès", "Activité : Épicerie", "", "Merci de me contacter pour confirmer ma commande.",
  ].join("\n"));
  const occasion = validateOrder({ ...valid, pack: "occasion", message: "Avant 10h & après\n18h" }).order!;
  const ar = buildWhatsAppMessage(occasion, "محل مواد غذائية", "ar");
  for (const part of ["باك مستعمل", "السعر: 4200 درهم", "Test Client", "الهاتف: 0612345678", "Fès", "محل مواد غذائية", "Avant 10h & après\n18h"])
    assert.ok(ar.includes(part), part);
  const url = new URL(whatsAppUrl("212600000000", ar));
  assert.equal(url.pathname, "/212600000000");
  assert.equal(url.searchParams.get("text"), ar);
});

test("numbers keep their reading order inside Arabic lines", () => {
  for (const [phone, pack] of [["0612345678", "neuf"], ["+33612345678", "occasion"]]) {
    const message = buildWhatsAppMessage(validateOrder({ ...valid, phone, pack }).order!, "محل ملابس", "ar");
    assert.doesNotMatch(message, /\d[ \u00A0]\d/, "digits split by a space are reordered");
    assert.doesNotMatch(message, /(?<!\u200E)\+\d/, "a bare + jumps to the wrong side");
  }
});

test("the site address comes from SITE_URL, else from Vercel", () => {
  const url = (env: Record<string, string>) => readEnv(env as unknown as NodeJS.ProcessEnv).SITE_URL;
  assert.equal(url({ SITE_URL: "https://example.com/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" }), "https://example.com");
  assert.equal(url({ VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" }), "https://x.vercel.app");
  assert.equal(url({}), "http://localhost:3000");
});

test("a placeholder WhatsApp number is never used", () => {
  for (const value of [undefined, "", "2126XXXXXXXX", "[NUMERO]", "123"]) assert.equal(parseWhatsAppNumber(value), null, String(value));
  assert.equal(parseWhatsAppNumber("+212 6 00 00 00 00"), "212600000000");
  assert.equal(parseWhatsAppNumber("0600000000"), "212600000000");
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
