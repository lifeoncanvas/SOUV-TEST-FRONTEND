# Test Plan - LICHT Signature Souvenirs storefront (focused round 1)

**Date:** 18 Dec 2026 | **Method:** same process and report format as the cleaning-app QA (`D:\cleaning2\qa`): plan -> approval -> execution -> defects -> Excel report (`QA-Report-licht-<date>.xlsx`)
**Targets:** Frontend `D:\souv-frontend` (React + Vite, :5173) | Backend `D:\souv-backend` (Spring Boot 3.5, Java 21, :8090) | Live https://lichtsignaturesouvenirs.store (read-only, only if reachable)
**Round type:** Focused (agreed 18 Dec): smoke + highest risks + today's changes. About 100 cases.

## 0. Approval summary

- **What we test:** the customer shopping journey (browse, search, bag, coupon, checkout, order tracking), money integrity (prices, totals, stock, coupons, PayPal paths that work without keys), access control (guest / customer A / customer B / admin across all 80 API endpoints), sign-in and password reset, the admin portal's product, order and content edits, uploads, and everything changed today: the real 22-product catalogue (V3/V4 migrations), the redesign and its animations, and the hourly maintenance job.
- **Top risks:** (1) the price customers pay is not the price the server holds (tampering, coupons, stock races); (2) one customer can see or change another's orders, addresses or bag; (3) admin endpoints reachable without the admin role; (4) today's catalogue migration breaks old orders, bags or links (empty Gift Boxes category, old occasion links); (5) placeholder business data goes live (USD cost shown as GBP, souvenir copy on gadget pages, placeholder testimonials/contact).
- **Safety:** isolated test database only, PayPal off (no keys) or sandbox, no real emails (mail is logged), no writes to Neon or live, synthetic test accounts only (`qa+a@example.test`).
- **Blocked / needs you:** see section 6 (environment). Real PayPal sandbox payments need sandbox keys; business answers in section 9.
- **Done means:** 0 open Critical, at most 2 open High (each with a workaround), every P1 case run, pass rate >= 95% of executed cases.
- **Effort:** a few hours of execution after the environment is ready.

## 1. Objective

Show that the storefront is safe to take payments on and that today's product, design and database changes did not break the shop, before real products go on sale.

## 2. Scope

| In scope | Notes |
|---|---|
| Customer journeys: home, collections, search, filters, product page, bag, coupon, checkout (bank transfer / pay on confirmation), order confirmation, order tracking, account (profile, addresses, orders, wishlist) | UI + API |
| Money integrity: server-side prices and totals, shipping fees and free-delivery threshold, coupons (expiry, limits, min order), stock reservation and release, quantity cap (100 per product) | API + DB read-back |
| Access control matrix: anonymous, customer A, customer B, admin over every endpoint group (`/api/account`, `/api/admin`, `/api/cart`, `/api/checkout`, `/api/orders/track`, `/api/payments`, reviews, uploads) | API |
| Auth: register, login, email verification, forgot/reset password, token expiry/revocation, rate limits | API |
| Admin portal: products (create/edit/price/stock/delete), categories, orders (status changes, cancel -> restock, refund), content blocks, coupons, reviews, customers | UI + API + DB |
| Uploads: admin product images and customer logos (type, size, path traversal) | API |
| Today's changes: V3 catalogue (22 products, 5 categories, prices, stock 100), V4 occasions, product/category/occasion images, redesign (header, hero, cards, footer), motion (reduced-motion respected), hourly expiry job, offline catalogue fallback | UI + DB |
| Security basics: headers, CORS, error messages, secrets in the repos (git grep, no values copied), mass assignment on DTOs | API + static |
| Accessibility smoke: keyboard, focus, contrast of the new grey-on-grey text, axe on 6 key pages, 1440 / 768 / 375 | UI |
| Live read-only check (only if the site is reachable): `/api/categories` answers with the shop's data, headers, no admin exposure | GET/HEAD only |

| Out of scope (this round) | Reason |
|---|---|
| Real PayPal payments, refunds through PayPal | No sandbox keys yet; local negatives only (forged capture/webhook) |
| Performance/load, cross-browser beyond Chromium, full GDPR audit | Focused round; planned for round 2 |
| Writing to Neon or live | Neon is out of compute hours and holds the real catalogue |
| Fixing code | QA reports; developers fix |

## 3. Risk ranking

| Area | Impact if broken | Likelihood | Risk | Test depth |
|---|---|---|---|---|
| Price/total integrity at checkout (client-sent prices ignored, coupon stacking, negative/huge qty, stock oversell under parallel checkout) | Lost money, overselling | Medium (code recalculates; must prove it) | **High** | Deep: boundary + parallel requests + DB read-back |
| Access control / IDOR (orders by number, addresses, bag token, order tracking by number+email, admin role) | Personal-data breach, account abuse | Medium | **High** | Deep: 4-role matrix on every endpoint group |
| Payments without keys (PayPal hidden; forged capture and webhook refused; unpaid-order expiry and restock) | Free goods, stuck stock | Medium | **High** | Targeted |
| Auth (reset token, brute force, rate limiter behind proxy, JWT secret strength, token version bump on password change) | Account takeover | Low-Medium | **High** | Targeted |
| Today's catalogue migration (old order lines keep name/price, bags/wishlists emptied cleanly, removed categories still linked from Gift Boxes page and old content) | Broken shop, confused customers | Confirmed in part | **High** | Deep: DB + UI |
| Business data placeholders (USD cost as GBP prices, "personalise / keepsake" copy on gadgets, placeholder testimonials, phone/email) | Wrong charges, trust | Confirmed | Medium | Checklist |
| Admin portal persistence and validation | Admin edits lost or invalid data | Low | Medium | Each action read back after reload |
| Uploads (file type, size, SVG/HTML, traversal) | Stored XSS, disk abuse | Low | Medium | Payload set |
| Redesign + motion (layout at 375/768/1440, focus, contrast, reduced motion, image fallbacks) | Unusable or inaccessible pages | Medium | Medium | UI + axe |
| Neon compute drain (job interval, pool idle) | Database offline mid-month | Fixed today | Low | Config check + log timing |

## 4. Strategy by level

| Level | Share | What is covered |
|---|---|---|
| Unit (existing) | Run only | Backend `mvn test` (Checkout, PayPal flow, Security, Unit tests on H2) as the entry gate; failures reported, no new unit tests |
| Integration / API | ~55% | Every endpoint group with the 4-role matrix, negative and boundary inputs, parallel requests for stock and coupons, DB/state read-back via admin API after each write |
| System / E2E (UI) | ~30% | 6 journeys: (1) browse -> bag -> checkout -> confirmation -> track; (2) register -> verify -> sign in -> address -> order history; (3) forgot/reset password; (4) admin edits product price/stock and it shows in the shop; (5) admin cancels an order -> stock returns; (6) coupon at checkout |
| Non-functional | ~10% | axe on 6 pages, keyboard/focus, 3 viewports, reduced-motion, offline-catalogue fallback when the API is down |
| Business review | ~5% | Owner checklist: prices, currency, copy, contact details, testimonials (section 9) |

## 5. Test types and planned cases

| Area | Cases | P1 | Examples |
|---|---|---|---|
| Smoke | 8 | 8 | API up, categories = 5 new ones, 22 products, product page, bag add, checkout page, admin login, sitemap |
| Catalogue & today's migration | 12 | 6 | V3/V4 applied once; old order lines intact with product unlinked; prices/stock as PDF; images for all 22 (main + gallery); Gift Boxes page links; occasion links; search/filter counts; offline catalogue matches API |
| Cart & checkout integrity | 18 | 14 | client price ignored; qty 0/1/100/101/-1/huge; stock 100 oversell with 20 parallel checkouts; shipping fee & free threshold; coupon valid/expired/limit/min-order/case; double submit; unpaid expiry + restock |
| Access control (4-role matrix) | 20 | 16 | `/api/admin/**` as A/B/anon; A reads B's order by number; track with wrong email; A uses B's cart token; address edit/delete by id; wishlist; review on another's behalf |
| Auth & session | 12 | 8 | register validation; login lockout/limit; reset token single use + expiry; password change bumps token version; JWT tamper / alg none; `/me` after delete |
| Payments (no keys) | 8 | 6 | PayPal hidden when unset; forged `/paypal/capture` for another order; webhook 503 without id; bank-transfer order stays UNPAID; admin refund on unpaid |
| Admin portal | 10 | 4 | product create/edit/delete with read-back; negative price/stock refused; category delete with products; order status transitions; content edit; coupon CRUD |
| Uploads & input | 6 | 3 | non-image, SVG with script, 9 MB, path traversal name, HTML in enquiry/review/name |
| Security basics | 6 | 4 | headers (CSP, HSTS behind proxy, X-Frame), CORS origin matrix, error leakage, secrets in repo (names only), mass-assignment on checkout/register DTOs |
| UI, design & a11y | 10 | 3 | 3 viewports per key page; focus visible; contrast of grey headline/labels; reduced-motion; broken images; mobile menu; animations do not hide content when JS slow |
| **Total** | **110** | **72** | |

## 6. Environment and safety (decision needed)

The agreed isolated copy cannot be built yet: my workspace cannot download Java libraries (Maven Central `repo.maven.apache.org` is blocked by the session's network settings). Options:

| Option | What happens | Effect |
|---|---|---|
| **A. Allow Maven Central (recommended)** | You add `repo.maven.apache.org` under claude.ai Settings -> Capabilities (allowed domains). I build and run both apps in my workspace on a throwaway H2 database | Fully isolated, as agreed; backend unit tests also run |
| B. Use your local stack | I test your running `localhost:5173` / `:8090` through the built-in browser (API calls from the page, UI clicks) | Works now; test orders, accounts and stock changes land in your local `data/` database (reset afterwards by renaming `data` again). No backend unit tests |

Either way: PayPal off (no keys), no SMTP (emails logged), no Neon, no live writes, synthetic accounts only, secrets never copied into reports.

## 7. Test data

| Data | Detail |
|---|---|
| Customer A / B | `qa+a@example.test`, `qa+b@example.test`, self-registered |
| Admin | Fresh admin for the test DB (option A) or your new admin (option B, you sign in; I never see the password) |
| Anonymous | Guest with and without a bag token |
| Products | The 22 real products; one test-only product created and deleted by admin tests |
| Coupons | `WELCOME10` (seeded) + test coupons: expired, usage limit 1, min order £50, fixed £5 |
| Edge inputs | Unicode/long names, `<script>`/`<img onerror>` payloads, SQL-like strings, invalid postcodes/phones, qty 0/-1/101/1e9, decimal prices |

## 8. Tools

Built-in browser (UI, screenshots, in-page `fetch` for API), Node scripts for API/parallel tests (option A), axe-core, Python `openpyxl` for the Excel report (same layout as the cleaning report: Summary, Defects, Test Cases, Coverage, Not Tested, Owner Decisions).

## 9. Owner decisions needed (do not block testing)

| # | Question | Why it matters |
|---|---|---|
| OD-01 | Selling prices and currency: the shop shows supplier USD cost as GBP. Real prices, and GBP, USD or NGN? | Oracle for every price test; checkout currency |
| OD-02 | Keep the Gift Boxes and Personalised pages, rework them, or remove them? | Their links point to removed categories |
| OD-03 | Are any of the 22 products personalisable? | Product page copy says "ready to personalise" |
| OD-04 | Real contact phone/email, testimonials, Instagram handle | Placeholders still live |
| OD-05 | Shipping fees (£8 / £18 / free over £150) right for this range? | Fee tests use these values |

## 10. Exit criteria and deliverables

- Exit: as in section 0 ("Done means").
- Deliverables in `D:\souv-frontend\qa\`: `test-plan.md` (this file), `test-cases.md`, `results/*.md`, `defects.md`, `test-report.md`, and `QA-Report-licht-<date>.xlsx`.
