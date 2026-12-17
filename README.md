# MEHRAYA · Next.js Storefront

A complete rebuild of the MEHRAYA e-commerce store from Django + vanilla JS into a modern **Next.js 15** full-stack application with **TypeScript**, **Tailwind CSS** and a **Prisma** database.

## What's inside

- **Full-stack** Next.js App Router app with route handlers (`src/app/api`) for the entire backend.
- **Database** via Prisma (SQLite for local dev, Postgres-ready for production).
- **Auth** with HTTP-only, signed JWT session cookies and bcrypt password hashing.
- **Storefront**: editorial homepage, shop with live filters, category pages, product detail with variants/size guide/reviews, cart drawer, wishlist, checkout, order history & tracking.
- **Customer accounts**: profile, saved addresses, password change, password reset.
- **Admin panel** at `/admin`: dashboard stats, products, categories, orders, coupons, returns, review moderation, store settings.
- **AI-style stylist widget** (deterministic, database-backed recommendations).
- **Payments UI**: Cash on Delivery, Bank Transfer, Card, and mobile wallets, driven by store settings.

## Getting started

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open http://localhost:3000

### Demo accounts (seed data)

| Role | Email | Password |
| ---- | ----- | -------- |
| Admin | `admin@mehraya.pk` | `Password123!` |
| Customer | `ayesha@example.com` | `Password123!` |
| Customer | `hassan@example.com` | `Password123!` |

### Demo coupons

`WELCOME10` · `EID15` · `MEHRAYA25`

## Scripts

| Command | Purpose |
| ------- | ------- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run db:push` | Apply the Prisma schema to the database |
| `npm run db:seed` | Load demo catalogue, users, reviews and coupons |
| `npm run db:reset` | Reset the database and re-seed |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
prisma/            schema.prisma, seed.ts, seed-data.json
public/images/     product photography, category tiles, editorial art
src/app/           routes & API handlers (App Router)
src/components/    UI, layout, product, cart, shop, admin, stylist
src/lib/           db, auth, cart, orders, queries, money, constants
```

## Moving to Postgres for production

1. In `prisma/schema.prisma` change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` to your hosted Postgres connection string.
3. Run `npx prisma db push` (or `prisma migrate deploy`) and `npm run db:seed`.

## Payments

The checkout supports Cash on Delivery, Bank Transfer, Card and mobile wallets as selectable methods, with the enabled methods controlled from the admin settings. Live card processing still needs a gateway (Stripe Elements + a webhook to mark orders paid). See `PROJECT-NOTES.md` for the full remaining-work list.

## Environment variables

See `.env.example`. At minimum set `DATABASE_URL` and a strong `JWT_SECRET`.
