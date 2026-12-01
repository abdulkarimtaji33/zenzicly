# Zenzicly

Occult sciences, certified gemstones and courses in one platform. "The Observatory" design.

- `apps/web`: Next.js 16, React 19, Tailwind v4, React Three Fiber (Living Sky, Gem Stage), motion, Lenis
- `apps/api`: NestJS 11, MariaDB (hand-written SQL migrations in `src/db/migrations`), Swiss Ephemeris chart engine
- `db/db.sql`: schema plus seed data. Cities (153k rows) are copied from the astrology database; see below.

## Run locally
    cd apps/api && cp .env.example .env && npm i --ignore-scripts && npm run build && node dist/db/migrate.js && node dist/db/seed.js && node dist/main.js
    cd apps/web && npm i && npm run dev
`swisseph-v2` is a native module; on Windows copy a prebuilt one from another project if node-gyp has no matching toolset.

## Deploy (VPS, see /root/.app-credentials for the DB user)
Build locally (the VPS has little RAM), ship `apps/api/dist` + `apps/web/.next/standalone` (+ `.next/static`), start with `ecosystem.config.cjs`. nginx: `/api/` to 4820, everything else to 4830.

## Test mode
With no `STRIPE_SECRET_KEY` the checkout runs in test mode: orders are marked paid, nothing is charged. Set the key and webhook secret to go live.

## Cities
    INSERT INTO zenzicly.cities SELECT c.id,c.name,s.name,co.name,c.country_code,c.latitude,c.longitude,COALESCE(c.timezone,s.timezone),c.population
    FROM astrology.cities c JOIN astrology.states s ON s.id=c.state_id JOIN astrology.countries co ON co.id=c.country_id;

## Redeploying web
After extracting a new standalone build on the server, delete `.next/server/route-cache` before `pm2 restart zenzicly-web`, or old prerendered pages keep being served.
