# Cuppa partner demo — Wanderly Travel

A small Next.js site that plays a Cuppa partner, to check every way a partner sells travel eSIMs:

| Page | Integration | Who takes payment |
|---|---|---|
| `/booking` | Embedded picker (`<cuppa-esim>`) in a $9 booking; the server prices the eSIM and creates it | The partner (Stripe test mode) |
| `/react` | The same picker mounted from React with `CuppaEmbed.mount()` | The partner |
| `/hosted` | Hosted embed (`<cuppa-esim mode="hosted">`) | Cuppa |
| `/shop` | Hosted shop link | Cuppa |

It only runs with **test** keys: no real payment is taken, so a live key would create real eSIMs nobody paid for (refused unless `DEMO_ALLOW_LIVE_KEY=true`, and always refused on `/booking`).

## 1. Set up the partner in Cuppa

In the Cuppa dashboard (production `https://app.cuppa.so`, or staging):

1. **Developers → API keys**: create a **test** publishable key (`pk_test_…`) and a **test** secret key (`sk_test_…`).
2. **Data plans**: at least one live plan priced in **USD** (for example Japan).
3. For `/shop`: copy your shop link from **Settings → Checkout**.

Nothing to add for your site's address: test keys show the picker on any site, and live keys do too unless you list sites under **Settings → Branding → Allowed origins**.

## 2. Run it locally

```bash
pnpm install          # or npm install
cp .env.example .env.local
# fill in NEXT_PUBLIC_CUPPA_PUBLISHABLE_KEY, CUPPA_SECRET_KEY, STRIPE_SECRET_KEY (and NEXT_PUBLIC_CUPPA_SHOP_URL)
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
- Airport transfers → 2: the transfer line and total double.
- Enter an email and Pay with Stripe (card `4242 4242 4242 4242`): after payment the server creates one eSIM per traveller. With a test key each shows `delivered` and billing `not_charged`.
- A regional plan (for example Asia, picked for Japan) is accepted: the server checks the trip's country against the plan's `countries`.

**/react**: switch trips; the picker follows, the basket fills from `onChange`. "No trip selected" hides it.

**/hosted**: with a test key the picker shows your real plans and the buttons say **Preview**: choosing one fires `cuppa:checkout` with `preview: true` and opens nothing (production checkout takes real payments). To take a real order, set `NEXT_PUBLIC_CUPPA_HOSTED_PUBLISHABLE_KEY` to a `pk_live_` key: Buy opens Cuppa's checkout (`?via=embed`) on `app.cuppa.so`; pay for the cheapest plan, then refund it in Stripe. (On staging, a test key and `4242 4242 4242 4242` check out.) Tick "Open checkout myself" to see `cuppa:checkout` cancelled and the URL opened in a new tab.

**/shop**: the link opens your Cuppa shop with `source` and `campaign` tags.

Every page lists the `cuppa:*` events it receives.

## 4. Deploy to Vercel

1. Push this folder to its own GitHub repository.
2. In Vercel: **Add New → Project**, import the repository (framework: Next.js, defaults are fine).
3. **Settings → Environment Variables**: the same names as `.env.local`. Mark `CUPPA_SECRET_KEY` and `STRIPE_SECRET_KEY` as sensitive.
4. Deploy. No Cuppa dashboard change is needed for the new address.

## If the picker doesn't appear

| Event in the log | Cause |
|---|---|
| `origin_not_allowed` | Your live key is locked to the sites under Allowed origins and this isn't one: the message names the address to add (or clear the list) |
| `timeout` | The picker didn't load and Cuppa couldn't say why: network or a content blocker |
| `invalid_key` | Wrong or revoked publishable key |
| `no_offers` | No live plan for that destination in USD |
| `not_supported` (hosted) | The hosted shop isn't switched on for this partner |
| no event, nothing shown (booking) | No destination yet, or not a place the picker recognises: it waits quietly |
