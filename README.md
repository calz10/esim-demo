# Cuppa partner demo — Wanderly Travel

A small Next.js site that plays a Cuppa partner, to check every way a partner sells travel eSIMs:

| Page | Integration | Who takes payment |
|---|---|---|
| `/booking` | Embedded picker (`<cuppa-esim>`) in a $9 booking; the server prices the eSIM and creates it | The partner (faked here) |
| `/react` | The same picker mounted from React with `CuppaEmbed.mount()` | The partner |
| `/hosted` | Hosted embed (`<cuppa-esim mode="hosted">`) | Cuppa |
| `/shop` | Hosted shop link | Cuppa |

It only runs with **test** keys: the partner's card payment is faked, so a live key would create real eSIMs nobody paid for (refused unless `DEMO_ALLOW_LIVE_KEY=true`).

## 1. Set up the partner in Cuppa

In the Cuppa dashboard (production `https://app.cuppa.so`, or staging):

1. **Developers → API keys**: create a **test** publishable key (`pk_test_…`) and a **test** secret key (`sk_test_…`).
2. **Settings → Branding → Allowed origins**: add `http://localhost:3000`, and later your Vercel URL (for example `https://cuppa-partner-demo.vercel.app`). The picker only appears on these sites.
3. **Data plans**: at least one live plan priced in **USD** (for example Japan).
4. For `/hosted` and `/shop`: the hosted shop must be switched on by Cuppa staff (Admin → Partners → Storefront), with your site's address under its origins too.

## 2. Run it locally

```bash
pnpm install          # or npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY, CUPPA_SECRET_KEY (and NEXT_PUBLIC_CUPPA_SHOP_URL)
pnpm dev
```

Open http://localhost:3000. The home page shows which settings are missing.

To use staging instead of production, set:

```bash
NEXT_PUBLIC_CUPPA_EMBED_JS=https://goldfish-app-o273r.ondigitalocean.app/embed-script/v1/embed.js
CUPPA_API_URL=https://goldfish-app-o273r.ondigitalocean.app/api/partner/v1
```

and use staging's keys.

## 3. What to check

**/booking**
- Type `japan`: the offer appears. Tick a plan: the total goes from $9.00 to $9.00 + the plan price, with no page code (`base-amount` + `total-target`).
- Travellers → 3: the line is 3 × the plan price.
- Enter an email and Pay: the server prices the line from Cuppa, then creates one eSIM per traveller. With a test key each shows `delivered` and billing `not_charged`.

**/react**: switch trips; the picker follows, the basket fills from `onChange`. "No trip selected" hides it.

**/hosted**: choose a destination, Buy, and you land on Cuppa's checkout (`?via=embed`) on `app.cuppa.so`. Production Stripe is live, so set `NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY` to a `pk_live_` key, pay with a real card for the cheapest plan, then refund it in Stripe. (On staging, a test key and `4242 4242 4242 4242` work instead.) Tick "Open checkout myself" to see `cuppa:checkout` cancelled and the URL opened in a new tab.

**/shop**: the link opens your Cuppa shop with `source` and `campaign` tags.

Every page lists the `cuppa:*` events it receives.

## 4. Deploy to Vercel

1. Push this folder to its own GitHub repository.
2. In Vercel: **Add New → Project**, import the repository (framework: Next.js, defaults are fine).
3. **Settings → Environment Variables**: the same names as `.env.local`. Mark `CUPPA_SECRET_KEY` as sensitive.
4. Deploy, then add the Vercel URL (`https://<project>.vercel.app`) to **Allowed origins** in the Cuppa dashboard, and to the storefront's origins for `/hosted`.

## If the picker doesn't appear

| Event in the log | Cause |
|---|---|
| nothing, then `cuppa:error timeout` | This site's address isn't in Allowed origins (the browser refuses to show the picker) |
| `invalid_key` | Wrong or revoked publishable key, or a test key against Cuppa's live checkout in hosted mode (the message says which key to use) |
| `no_offers` | No live plan for that destination in USD |
| `not_supported` (hosted) | The hosted shop isn't switched on for this partner |
| no event, nothing shown (booking) | No destination yet, or not a place the picker recognises: it waits quietly |
