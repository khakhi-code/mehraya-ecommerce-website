# MEHRAYA · Port Notes (Django → Next.js)

## What was ported

The original Django project was a thin server-rendered shell plus a DRF JSON API consumed by vanilla JS. This rebuild turns it into a single Next.js full-stack app.

### Data
- All **7 active categories** (Women, Men + 5 sub-categories) and all **18 active clothing products** were imported from the Django SQLite database, including names, slugs, descriptions, prices, compare-at prices, stock and images.
- Each product was expanded into **5 size variants** (XS–XL) with colour swatches, SKUs and per-size stock.
- A shared **size chart**, sample **reviews**, **store settings** and **coupons** were seeded.
- Product photography and category tiles were copied from the Django `static/img/catalog` folder into `public/images`.

### Features
| Django | Next.js |
| ------ | ------- |
| Template page shells + DRF API | App Router pages + `src/app/api/*` route handlers |
| JWT in localStorage | HTTP-only signed JWT session cookie (`jose`) |
| Django session guest cart | Guest cart keyed on an HTTP-only guest cookie |
| `User` + `Address` | Prisma `User` + `Address` |
| `Product`/`Variant`/`Image`/`Review`/`SizeChart`/`Wishlist` | Matching Prisma models |
| `Cart`/`CartItem` | Matching Prisma models with merge-on-login |
| `Order`/`OrderItem`/`OrderEvent`/`Coupon`/`ReturnRequest`/`StoreSettings` | Matching Prisma models |
| Django admin | Custom `/admin` panel |
| AI stylist (`assistant.py`) | `/api/stylist` deterministic recommendation engine |

## Design
The original was a hand-written 4,500-line CSS file with a warm espresso/brown token palette. The rebuild keeps the editorial, premium fashion feel but modernises it: a cream/paper canvas, clay accent, Cormorant Garamond display type with DM Sans, generous whitespace, hover reveals, scroll animations, a mega-menu, full-screen search, a slide-in cart drawer and a dark mode. It is fully responsive.

## Known remaining work

These are intentionally documented rather than half-built:

1. **Live card payments** — the card method exists in the UI and settings, but real processing needs a gateway (e.g. Stripe Elements) plus a webhook to mark orders paid. COD, bank transfer and wallet flows work end-to-end (orders are created and marked pending until verified).
2. **Transactional email** — password reset and order confirmations generate the correct data/links but no mail provider is configured. Add one (Resend, SendGrid, SMTP) and wire it into `api/auth/reset` and checkout.
3. **Image uploads** — the admin product form accepts an image path; a file upload needs a storage provider (S3 / Cloudinary / Vercel Blob).
4. **Wallet settlement** — JazzCash/Easypaisa is captured as a pending method; a merchant API integration would auto-verify payments.
5. **Product variants in the admin form** — variants are generated on creation and editable in the database; a dedicated variant editor UI is future work.
6. **Production database** — local dev uses SQLite; switch the Prisma provider to Postgres for deployment.
7. **Automated tests** — no test suite is included yet.
