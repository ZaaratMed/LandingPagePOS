# POS landing page (Arabic / French)

Landing page selling two touchscreen till packs in Morocco. Next.js 16, React 19, TypeScript, Tailwind CSS 4.
Arabic is at `/`, French at `/fr`.

```bash
npm install
npm run dev        # work on the site: http://localhost:3000
npm run preflight  # what is still missing before launch
npm test           # prices, validation, WhatsApp message, translations, tracking rules
npm run build && npm start
```

## Before launch

1. **`.env.local`** (on your host: the environment variables). See `.env.example`.
   - `BUSINESS_WHATSAPP_NUMBER`: digits only, `212...`. Until it is real, WhatsApp never opens.
   - `SITE_URL`: the final address, with `https://`. Not needed on Vercel, which provides it.
   - `META_PIXEL_ID`, `LEAD_WEBHOOK_URL`, `LEAD_WEBHOOK_SECRET`.
2. **`src/config/business.ts`**: company name, equipment details, warranty terms, delivery cost, software licence, towns near Fès.
3. **Photos and video**: [docs/IMAGES.md](docs/IMAGES.md).
4. Set `SHOW_PLACEHOLDERS=false`. Details still missing are then hidden instead of shown as `[...]`.
5. `npm run preflight`, then `npm run build`. Values are fixed at build time: **rebuild after every change**.

## Where to change things

| What | File |
| --- | --- |
| Prices, warranty lengths, default pack | `src/config/offers.ts` (the texts, summary and WhatsApp message follow) |
| Texts | `src/content/ar.ts`, `src/content/fr.ts` (same keys, checked at build) |
| Pictures and video | `src/config/images.ts` |
| Colours, sizes, radius | top of `src/app/globals.css` |
| WhatsApp message, form rules | `src/lib/order.ts` |

## Orders

The form checks the fields, saves the lead (`POST /api/leads`), then opens WhatsApp with the message ready.
The customer is told that the request is complete only once they send that message.
If saving fails, WhatsApp still opens and the page says the details were not saved.

Leads go to every destination configured:

- **`.data/leads.jsonl`**: always, on your computer or your own server. One line per submission; a customer who
  corrects their details adds a line with the same `id`, and the last one counts. Personal data: never commit or publish it.
- **`LEAD_WEBHOOK_URL`**: Google Sheet ([script to paste](docs/google-sheet-lead-webhook.gs)), Make, n8n...
  **Required on Vercel**, which does not keep files.

## Ads and tracking

- Useful ad links: `/?pack=occasion` (pack already selected), `/fr`, `/#commande` (form already open).
- `utm_*` and `fbclid` are remembered for 30 days and saved with each lead.
- `ViewContent`: once per page load. `Lead`: once per request, only after the server confirmed the save.
- `SelectPack`, `OpenOrderForm`, `OpenWhatsApp`: custom events, not conversions.
- **Purchase** is never sent by the site, because nothing on it proves a sale. When a sale is confirmed, record it
  in Meta Events Manager as an offline event or through the Conversions API. Each lead keeps what is needed to match
  it: its `id` (the event ID of its `Lead`), `fbclid`, `fbp` and `fbc`.
