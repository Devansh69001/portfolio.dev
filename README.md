# Interactive Storybook Developer Portfolio & Admin CMS

A full-stack interactive hand-drawn storybook developer portfolio and complete Content Management System built for **Cloudflare Workers**, **Workers Static Assets**, **Cloudflare D1**, and **Cloudflare R2** using `cloudflare.config.ts` and the `cf` CLI.

## Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger, Framer Motion, React Three Fiber (`three`), and hand-drawn SVG illustrations.
- **Backend**: Hono Worker (`src/worker/index.ts`) using `@cloudflare/vite-plugin`, Zod validation (`@hono/zod-validator`), PBKDF2-SHA256 Web Crypto auth, HttpOnly DB-backed sessions, and streaming R2 media handling.
- **Blank Placeholders**: All personal copy, profile images, skills, projects, experience, achievements, certificates, and social links ship as editable blank placeholders in `migrations/0002_seed_placeholders.sql` and `src/shared/placeholders.ts`.

## Local Development

1. Copy local environment variables:
   ```bash
   cp .dev.vars.example .dev.vars
   ```
   Edit `ADMIN_SETUP_TOKEN` in `.dev.vars` to your chosen one-time setup secret.

2. Apply local D1 migrations:
   ```bash
   npm run db:migrate:local
   ```

3. Start the integrated Vite + Cloudflare Workers dev server:
   ```bash
   npm run dev
   ```

4. Open the public portfolio at `http://localhost:5173/`, or inspect local D1/R2 state at `http://localhost:5173/cdn-cgi/local/explorer`.

5. Initialize your Admin Dashboard at `http://localhost:5173/admin/setup` using the `ADMIN_SETUP_TOKEN` from `.dev.vars` (or seed via CLI using `npm run admin:seed`), then sign in at `/admin/login`.

## Verification Commands

- Generate Worker binding types: `npm run cf-typegen`
- Typecheck client + worker + config: `npm run typecheck`
- Run Workers runtime integration tests (`@cloudflare/vitest-plugin`): `npm test`
- Build production assets & Worker bundle: `npm run build`
- Dry-run deployment packaging: `npx cf deploy --dry-run`

## Deploying to Cloudflare Workers

1. Sign in to the `cf` CLI (`npx cf auth login`), then deploy (`npm run deploy` automatically provisions missing D1/R2 bindings configured in `cloudflare.config.ts`). Record any created resource IDs in `cloudflare.config.ts`.
2. Apply remote D1 migrations (passing your remote D1 database UUID from `cloudflare.config.ts` or `npx cf d1 list`):
   ```bash
   npx cf d1 migrations apply <REMOTE_D1_DATABASE_ID>
   ```
3. Set the production setup secret:
   ```bash
   npx wrangler secret put ADMIN_SETUP_TOKEN --name storybook-portfolio
   ```
4. Initialize your admin user at `/admin/setup` or run `npm run admin:seed -- --remote --database-id <REMOTE_D1_DATABASE_ID>`.
