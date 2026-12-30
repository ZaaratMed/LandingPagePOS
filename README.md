# POS landing page (Arabic / French)

Landing page selling two touchscreen till packs in Morocco. Next.js 16, React 19, TypeScript, Tailwind CSS 4.
Arabic is at `/`, French at `/fr`.

```bash
npm install
npm run dev        # work on the site: http://localhost:3000
npm run preflight  # what is still missing before launch
npm test           # prices, validation, saved orders, dashboard sign-in, translations, tracking rules
npm run build && npm start
```

## Before launch

1. **`.env.local`** (on your host: the environment variables). See `.env.example`.
   - `DATABASE_URL`: the PostgreSQL database that keeps the orders. **Without it, orders are lost on Vercel.**
   - `ADMIN_PASSWORD`: password of the dashboard, 12 characters or more.
   - `SITE_URL`: the final address, with `https://`. Not needed on Vercel, which provides it.
   - `META_PIXEL_ID`, and optionally `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET`.
2. **`src/config/business.ts`**: company name, equipment details, warranty terms, delivery cost, software licence, towns near Fès.
3. **Photos and video**: [docs/IMAGES.md](docs/IMAGES.md).
4. Set `SHOW_PLACEHOLDERS=false`. Details still missing are then hidden instead of shown as `[...]`.
5. `npm run preflight`, then `npm run build`. Values are fixed at build time: **rebuild after every change**.

## Where to change things

| What | File |
| --- | --- |
| Prices, warranty lengths, default pack | `src/config/offers.ts` (the texts and saved orders follow) |
| Texts | `src/content/ar.ts`, `src/content/fr.ts` (same keys, checked at build) |
| Pictures and video | `src/config/images.ts` |
| Colours, sizes, radius | top of `src/app/globals.css` |
| Form rules | `src/lib/order.ts` |
| Dashboard | `src/app/(admin)/admin/` |

## Orders

The form checks the fields and saves the order (`POST /api/leads`). The customer then sees that it was received.
If saving fails, the form says so, keeps what was typed and lets them try again: nothing is announced as received
unless it is stored.

Orders are read at **`/admin`**, protected by `ADMIN_PASSWORD`: newest first, with the phone number to call,
the ad that brought the customer, and a status (new, called, confirmed, cancelled). New orders appear when the page
is opened, brought back to the front, or refreshed. Ten wrong passwords block that visitor for 15 minutes.

**Telegram** (optional): create a bot with @BotFather, put its token in `TELEGRAM_BOT_TOKEN`, redeploy, then link your
Telegram from the dashboard. Each new or corrected order is then announced there. A message that cannot be sent never
affects the order, and the dashboard shows it.

Where they are kept (`src/lib/lead-store.ts`):

- **`DATABASE_URL`**: PostgreSQL, for example Neon from the Vercel Marketplace. **Required on Vercel**, which does not
  keep files. The tables are created by themselves at the first order.
- **`.data/leads.jsonl`**: used instead when there is no database, on your computer or your own server.
- **`LEAD_WEBHOOK_URL`**: optional copy to a Google Sheet ([script to paste](docs/google-sheet-lead-webhook.gs)), Make, n8n...

A customer who corrects their details updates the same order. Personal data: never commit or publish it.

## Ads and tracking

- Useful ad links: `/?pack=occasion` (pack already selected), `/fr`, `/#commande` (form already open).
- `utm_*` and `fbclid` are remembered for 30 days and saved with each lead.
- `ViewContent`: once per page load. `Lead`: once per request, only after the server confirmed the save.
- `SelectPack`, `OpenOrderForm`: custom events, not conversions.
- **Purchase** is never sent by the site, because nothing on it proves a sale. When a sale is confirmed, record it
  in Meta Events Manager as an offline event or through the Conversions API. Each lead keeps what is needed to match
  it: its `id` (the event ID of its `Lead`), `fbclid`, `fbp` and `fbc`.
