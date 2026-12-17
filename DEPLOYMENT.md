# Deploying MEHRAYA

The app is a standard Next.js project and deploys anywhere that runs Node. Two common paths:

## Option A — Vercel + hosted Postgres (recommended)

1. **Create a database** on Neon, Supabase, Railway or Vercel Postgres and copy its connection string.
2. **Switch Prisma to Postgres** in `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. **Push the schema and seed** from your machine (temporarily pointing `DATABASE_URL` at the hosted DB):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4. **Import the repo into Vercel.** Set these environment variables in the project settings:
   - `DATABASE_URL` — your Postgres connection string
   - `JWT_SECRET` — a long random string
   - `NEXT_PUBLIC_SITE_URL` — your production URL
5. Deploy. Vercel runs `npm install` (which generates the Prisma client) and `next build`.

> Note: SQLite does not persist on serverless platforms, so Postgres is required for Vercel.

## Option B — Any Node host (Railway, Render, Fly.io, a VPS)

1. Set the environment variables above (SQLite is fine on a host with a persistent disk).
2. Build and run:
   ```bash
   npm install
   npx prisma db push
   npm run db:seed   # first deploy only
   npm run build
   npm start
   ```

## Post-deploy checklist

- [ ] Change the seeded demo passwords (`admin@mehraya.pk` etc.) or delete demo users.
- [ ] Set a strong `JWT_SECRET`.
- [ ] Point `NEXT_PUBLIC_SITE_URL` at the live domain.
- [ ] Configure a mail provider for order confirmations and password resets.
- [ ] Add a payment gateway (Stripe) before enabling card checkout.
- [ ] Switch the Prisma provider to Postgres for serverless hosting.

## Useful commands

```bash
npx prisma studio        # inspect data
npx prisma db push       # sync schema
npm run db:reset         # wipe + reseed (dev only!)
```
