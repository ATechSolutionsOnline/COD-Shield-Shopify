# 🛡️ COD-Shield PRO — Complete Fake-Order Prevention for Shopify

The flexible, everything-included version. One small app (deploys free) that gives you:

- **Custom COD order form** for product pages (Dawn / OS 2.0 compatible, lightweight).
- **Every field show/required — set live from the dashboard** (no code, no redeploy).
- **Fake IP blocking** — malformed/private/reserved IPs, blocklist, per-IP rate limit, and optional proxy/VPN detection.
- **Fraud scoring engine** — fake phones, gibberish, disposable emails, velocity, bulk, etc.
- **Auto actions** — tag, hold fulfillment, or cancel high-risk orders.
- **Webhook second layer** — also scores orders placed through normal checkout.
- **Live settings dashboard** — change every rule, threshold and blocklist in the browser; changes apply instantly.

Everything is hard-enforced on the server, so unlike a theme-only script it **cannot be bypassed** by disabling JavaScript.

---

## 🚀 Deploy (one time, ~20 min)

1. **Create a Custom App** in your store: Settings → Apps and sales channels → Develop apps → Create app → enable Admin API scopes `read_orders, write_orders, read_fulfillments, write_fulfillments` (plus fulfillment-order scopes if shown) → Install → copy the **Admin API token** (`shpat_…`) and **API secret key**.
2. **Put this folder on GitHub.**
3. **Deploy on Render** (free): New → Web Service → pick the repo → Build `npm install`, Start `npm start`. Add env vars (table below). Create.
4. **Connect the webhook:** in the custom app add an `orders/create` (JSON) subscription to `https://YOUR-APP-URL/webhooks/orders/create`.
5. **Open `https://YOUR-APP-URL/dashboard`** → log in with `admin` + your `DASHBOARD_PASSWORD`.

### Environment variables (set in Render)
| Key | Required | Purpose |
|---|---|---|
| `SHOPIFY_SHOP` | yes | `your-store.myshopify.com` |
| `SHOPIFY_ADMIN_TOKEN` | yes | Admin API token (`shpat_…`) |
| `SHOPIFY_API_SECRET` | yes | API secret key (verifies webhooks) |
| `DASHBOARD_PASSWORD` | yes | Password for `/dashboard` |
| `STOREFRONT_ORIGINS` | yes | `https://your-store.myshopify.com` (+ custom domain) |
| `PROXYCHECK_API_KEY` | optional | Enables proxy/VPN IP blocking (proxycheck.io) |

---

## 🧾 Install the order form on Dawn

1. Online Store → Themes → ⋯ → **Edit code**.
2. **Sections → Add a new section** named `cod-shield-form`, paste `theme/sections/cod-shield-form.liquid`. Save.
3. **Assets → Add a new asset** named `cod-shield-form.js`, paste `theme/assets/cod-shield-form.js`. Save.
4. **Customize** → a Product template → **Add section → COD-Shield Form** → set **App URL** to your Render URL.

The form auto-loads its required-field list from the app, so you configure everything in **one place — the dashboard**. (The customizer only controls appearance and which fields are visible.)

---

## 🎛️ The dashboard (the flexible part)

`/dashboard` has two tabs:

- **Activity** — every processed order with its risk score, level, action, and reasons.
- **Settings** — edit *everything*, live: general (COD-only, high-risk action, tag prefix), thresholds (review/high cutoffs, velocity, bulk limit), required fields, fake-IP blockingblocklists (phones/emails/IPs/keywords/disposable domains, one per line), and advanced score weights (JSON). Hit **Save** and it applies on the next order — no redeploy.


---

## 🚫 Fake IP blocking (how it decides)

On the form endpoint, before any order is created:
1. Malformed / private / reserved IP → blocked (spoofed).
2. Blocklisted IP → blocked.
3. Too many orders from one IP in the window → blocked (rate limit).
4. *(optional, needs `PROXYCHECK_API_KEY`)* known proxy/VPN/datacenter → blocked; IP-country ≠ shipping-country → flagged.

Blocked shoppers get a neutral message; the real reason is logged in the dashboard only.

---

## ⚡ Performance & reliability
- Storefront adds ~2KB inline CSS + one deferred ~5KB JS file → no render blocking, no framework. Negligible PageSpeed impact.
- Only 2 npm deps (`express`, `dotenv`); webhook is HMAC-verified and ACKs in <1s; errors are caught so one bad order can't crash the server.
- Free hosts sleep when idle (first request after sleep is slow); a ~$7/mo always-on plan or an uptime pinger on `/healthz` fixes it.

---

## 🗂️ File map
```
src/
  server.js         routes: webhook, form, config, dashboard
  settings.js       live settings (seeded from config/rules.json, saved to data/)
  dashboard.js      activity view + settings editor + form parser
  ip-check.js       fake-IP / proxy / rate-limit logic
  fraud-engine.js   risk scoring
  shopify.js        Admin API: tag / note / hold / cancel / create COD order
  verify-webhook.js HMAC verification
  db.js             velocity + IP tracking + decision logs
config/rules.json   DEFAULT settings (first-run seed; live edits go to data/settings.json)
theme/              Dawn section + deferred JS for the order form
```

## Local run
```
cp .env.example .env   # fill values
npm install
npm run dev            # http://localhost:3000/dashboard
```
