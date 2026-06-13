# MERE — Storefront with Stripe Checkout + Order Tracking

A static storefront (`index.html`) plus two Vercel serverless API routes:

- `POST /api/checkout` — creates a Stripe Checkout Session (server holds the secret key, prices are server-side, **Buy 1 Get 1 Free** is applied automatically) and returns the hosted checkout URL.
- `GET  /api/track?id=…` — looks up a Checkout Session and returns the real payment status plus a delivery timeline.

Pages: `index.html` (shop, with the hero video), `success.html` (order confirmation), `track.html` (tracking lookup).

---

## 1. Prerequisites
- A free [Vercel](https://vercel.com) account
- A [Stripe](https://stripe.com) account (start in **Test mode**)
- Node.js 18+ if you want to run it locally

## 2. Add your Stripe key
1. Stripe Dashboard → Developers → **API keys** → copy the **Secret key** (`sk_test_…`).
2. You'll add it to Vercel as the env var `STRIPE_SECRET_KEY` (step 3). For local dev, copy `.env.example` to `.env` and paste it in.

> Only the **secret** key is needed — checkout uses Stripe's hosted page, so there's no publishable key in the frontend.

## 3. Deploy to Vercel (easiest)
1. Push this folder to a Git repo (GitHub/GitLab/Bitbucket).
2. In Vercel: **Add New → Project → Import** the repo. Framework preset: **Other**. Leave build settings empty.
3. Project → **Settings → Environment Variables** → add:
   - Name: `STRIPE_SECRET_KEY`  Value: your `sk_test_…`  (add to Production + Preview)
4. **Deploy.** Vercel auto-detects `/api/*.js` as serverless functions and serves the HTML statically.

### Deploy from the CLI instead
```bash
npm i -g vercel
vercel              # link/create the project
vercel env add STRIPE_SECRET_KEY     # paste your key, choose Production
vercel --prod
```

## 4. Run locally
```bash
npm install
echo "STRIPE_SECRET_KEY=sk_test_xxx" > .env
npx vercel dev        # serves index.html AND the /api routes at http://localhost:3000
```
Opening `index.html` directly (file://) shows the shop, but **checkout/tracking need the API**, so use `vercel dev`.

## 5. Test a purchase
1. Add items, click **Checkout** → you're redirected to Stripe.
2. Use test card **4242 4242 4242 4242**, any future expiry, any CVC, any postal code.
3. After paying you land on `success.html` with your order number + a **Track your order** button.
4. The track page reads the live payment status from Stripe and shows the timeline. You can also visit `/track.html` and paste the order ID (it starts with `cs_…`, shown in the confirmation URL).

## 6. Go live
- Toggle Stripe to **Live mode**, copy the live secret key, and update `STRIPE_SECRET_KEY` in Vercel.
- Test once more with a real card.

---

## Notes & honest limitations
- **Prices are authoritative server-side** (`api/_catalog.js`). The client cart only sends product IDs + quantities, so prices can't be tampered with.
- **BOGO** is implemented as a one-time Stripe coupon equal to the value of the cheapest half of the units in the cart.
- **Payment status is real** (from Stripe). **Delivery stages are simulated** from the order timestamp. For genuine parcel scans, integrate a fulfilment/carrier API (e.g. EasyPost, AfterShip, Shippo) and replace the timeline in `api/track.js`, ideally persisting orders in a database and updating status via Stripe webhooks.
- Product photography is loaded from a CDN, except the **Cross Chain**, whose images are embedded in `index.html`. Swap any image by editing the `PRODUCTS` data in `index.html` and the matching entry in `api/_catalog.js`.
- The hero **video** is referenced by URL. Replace the `<source>` in `index.html`'s `.hero-media` with your own hosted MP4 for production (and add a matching `poster`).

## Recommended next step: webhooks (optional but ideal)
Create `api/webhook.js` subscribed to `checkout.session.completed`, store the order in a DB (e.g. Vercel Postgres/KV), and have `api/track.js` read fulfilment from there instead of estimating. Set `STRIPE_WEBHOOK_SECRET` and point a Stripe webhook at `/api/webhook`.

## File map
```
index.html        Storefront (hero video, product grid, PDP, cart, checkout)
success.html      Post-payment confirmation
track.html        Order tracking lookup + timeline
api/checkout.js   Creates Stripe Checkout Session (+ BOGO)
api/track.js      Returns payment status + timeline
api/_catalog.js   Server-side price list (source of truth)
package.json      Depends on `stripe`
vercel.json       Function settings
.env.example      Copy to .env for local dev
```
