# Devansh Gupta — Modular Engineering Portfolio & Owner Studio CMS

A full-stack **Modular Bento Grid** engineering portfolio and integrated **Owner Studio CMS** built on **Cloudflare Workers**, **Workers Static Assets**, **Cloudflare D1**, and **Cloudflare R2** using `cloudflare.config.ts` and the `cf` CLI.

## Architecture & Visual System

- **Design Language**: Deep Graphite (`#1C1D20`), Soft Cloud White (`#F2F4F1`), Sunshine Yellow (`#FFC928`), woven matte canvas texture, cursor-reactive spotlight Bento cards, and typography pairing **Space Grotesk**, **Inter**, and **IBM Plex Mono**.
- **Motion & Canvases**:
  - **Hero**: Interactive 2D Curl Noise `<canvas>` flow field + full-viewport rotating 3D wireframe orbital structure (`@react-three/fiber` / `three`) with reduced-motion SVG fallback and staggered headline reveals.
  - **Bento & Case Studies**: Asymmetric modular Bento overview, filterable discipline projects (`ProjectsSection`), and `/projects/:slug` detail views transitioned via **Project & Certificate Object Wipe curtains**.
  - **Scrolling & Controls**: Lenis smooth scrolling, top scroll-progress hairline, vertical animated Journey timeline, magnetic spring buttons (`MagneticButton`), grouped evidence-mapped Skills (no arbitrary percentages), separated Achievements & Research (`NCEAMBT 2025 Paper P042`), and Profile-integrated Certificate archive with PDF lightbox.
- **Backend & Storage**: Hono Worker (`src/worker/index.ts`) using `@cloudflare/vite-plugin`, Zod validation (`@hono/zod-validator`), PBKDF2-SHA256 Web Crypto authentication, HttpOnly D1 sessions, magic-byte validated R2 uploads (`/media/*`), and D1 migrations (`migrations/0001`–`0005`).

## Owner Studio CMS (`/admin`)

Accessible from the Navbar (`Admin CMS`), Profile (`Edit Profile, Photo & Docs`), or Footer (`Owner Studio CMS`):
- Edit personal profile details, focal-cropped portrait photography (`4:5`), and Resume PDF (`/admin/profile`).
- Manage Projects, screenshots, technologies, and auto-generated project slots (`/admin/projects`).
- Manage Certificates/PDFs, verification links, and auto-generated certificate slots (`/admin/certificates`).
- Manage domain Skills, Experience, Achievements, Visitor Inquiries, and Settings (`/admin/skills`, `/admin/experience`, `/admin/messages`, `/admin/settings`).

## Local Setup

1. Copy environment variables (never commit `.dev.vars`):
   ```bash
   cp .dev.vars.example .dev.vars
   ```
   Set `ADMIN_SETUP_TOKEN` in `.dev.vars`.

2. Install dependencies and apply local D1 migrations:
   ```bash
   npm install
   npm run db:migrate:local
   ```

3. Start the integrated Vite + Cloudflare Workers dev server:
   ```bash
   npm run dev
   ```

4. Initialize your owner credentials at `http://localhost:5173/admin/setup` (or via CLI `npm run admin:seed`).

## Verification Commands

- Typecheck: `npm run typecheck`
- Workers runtime tests (`@cloudflare/vitest-plugin`): `npm test`
- Production build: `npm run build`
- Dry-run Worker packaging: `npx cf deploy --dry-run`

## Deploying to Cloudflare Workers

1. Sign in via `npx cf auth login` and run `npm run deploy`.
2. Apply remote D1 migrations (`npx cf d1 migrations apply <REMOTE_D1_DATABASE_ID>`).
3. Configure production setup secret (`npx wrangler secret put ADMIN_SETUP_TOKEN --name storybook-portfolio`).
