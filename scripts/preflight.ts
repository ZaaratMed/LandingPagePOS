/**
 * npm run preflight: lists everything still to provide before running ads.
 * Exits with an error while something would lose orders or mislead a customer.
 */
import { existsSync } from "node:fs";
import sharp from "sharp";
import { business } from "../src/config/business.ts";
import { MIN_PASSWORD, readAdminPassword } from "../src/lib/admin-session.ts";
import { readTelegramToken } from "../src/lib/telegram.ts";
import { readEnv } from "../src/config/env.ts";
import { allImages, demoVideo, packImages } from "../src/config/images.ts";

for (const file of [".env.local", ".env.production", ".env"]) if (existsSync(file)) process.loadEnvFile(file);
const env = readEnv();
const blocking: string[] = [];
const missing: string[] = [];

if (!process.env.DATABASE_URL?.trim()) blocking.push("DATABASE_URL: orders go only to .data/leads.jsonl on this computer. On Vercel they would be LOST.");
if (!readAdminPassword()) blocking.push(`ADMIN_PASSWORD: missing or shorter than ${MIN_PASSWORD} characters. The dashboard (/admin) stays closed.`);
if (/localhost|127\.0\.0\.1/.test(env.SITE_URL)) blocking.push("SITE_URL still points to your computer: links shared on social networks will be wrong.");
if (env.SHOW_PLACEHOLDERS) blocking.push('SHOW_PLACEHOLDERS is "true": customers would see the dashed [placeholders].');

if (!readTelegramToken()) missing.push("TELEGRAM_BOT_TOKEN: no Telegram message for new orders.");
if (!env.META_PIXEL_ID) missing.push("META_PIXEL_ID: no Meta tracking.");
if (!business.name) missing.push("business.name: company name (header, footer, page titles).");
for (const [key, value] of Object.entries(business.specs)) if (!value) missing.push(`business.specs.${key}`);
for (const key of ["warrantyTerms", "deliveryTerms", "softwareLicence"] as const) if (!business[key]) missing.push(`business.${key}`);
if (business.nearbyTowns.length === 0) missing.push('business.nearbyTowns: only "Fès" itself is recognised as local.');
if (!demoVideo.source) missing.push("demoVideo.source: demonstration video (src/config/images.ts).");

for (const [id, image] of Object.entries(packImages)) if (!image) missing.push(`packImages.${id}: photo of this pack (src/config/images.ts).`);

for (const image of allImages) {
  const file = `public${image.src}`;
  if (!existsSync(file)) {
    blocking.push(`${file} does not exist.`);
    continue;
  }
  const { width = 0, height = 0 } = await sharp(file).metadata();
  const expected = image.width / image.height;
  if (Math.abs(width / height - expected) / expected > 0.02) {
    missing.push(`${file} is ${width}x${height}: expected the proportions of ${image.width}x${image.height}, it will be cropped.`);
  }
  if (image.placeholder) missing.push(`${file}: temporary photo to replace.`);
}

const print = (title: string, items: string[]) => items.length && console.log(`\n${title}\n${items.map((item) => `  - ${item}`).join("\n")}`);
print("BLOCKING: fix before running ads", blocking);
print("Still to provide", missing);
if (!blocking.length && !missing.length) console.log("Everything is in place.");
process.exitCode = blocking.length ? 1 : 0;
