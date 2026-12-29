# Devansh Gupta — Portfolio & Owner CMS

**Live site:** https://portfolio.devansh-gupta.workers.dev

![Home page](docs/snapshots/home.webp)

| Overview | Projects |
|---|---|
| ![Overview section](docs/snapshots/overview.webp) | ![Projects section](docs/snapshots/projects.webp) |
| **Project details** | **Certificates** |
| ![CarePulse project details](docs/snapshots/project-details.webp) | ![Certificates section](docs/snapshots/certificates.webp) |
| **Research** | **Events** |
| ![Research section](docs/snapshots/research.webp) | ![Events section](docs/snapshots/events.webp) |

<p>
  <img src="docs/snapshots/mobile-home.webp" alt="Home page on a phone" width="240" />
  <img src="docs/snapshots/mobile-certificates.webp" alt="Certificates on a phone" width="240" />
</p>

A full-stack **Modular Bento Grid** engineering portfolio and integrated **Owner Studio CMS** built on **Cloudflare Workers**, **Workers Static Assets**, **Cloudflare D1**, and **Cloudflare R2** using `cloudflare.config.ts` and the `cf` CLI.

## Architecture & Visual System

- **Design Language**: Deep Graphite (`#1C1D20`), Soft Cloud White (`#F2F4F1`), Sunshine Yellow (`#FFC928`), woven matte canvas texture, cursor-reactive spotlight Bento cards, and typography pairing **Space Grotesk**, **Inter**, and **IBM Plex Mono**.
- **Motion & Canvases**:
  - **Hero**: Interactive 2D Curl Noise `<canvas>` flow field + full-viewport rotating 3D wireframe orbital structure (`@react-three/fiber` / `three`) with reduced-motion SVG fallback and staggered headline reveals.
  - **Bento & Case Studies**: Asymmetric modular Bento overview, filterable discipline projects (`ProjectsSection`), and `/projects/:slug` detail views transitioned via **Project & Certificate Object Wipe curtains**.
  - **Scrolling & Controls**: Lenis smooth scrolling, top scroll-progress hairline, vertical animated Journey timeline, magnetic spring buttons (`MagneticButton`), grouped evidence-mapped Skills (no arbitrary percentages), separated Achievements & Research (`NCEAMBT 2025 Paper P042`), and a filterable certificate gallery with full-size preview, zoom and download.
- **Backend & Storage**: Hono Worker (`src/worker/index.ts`) using `@cloudflare/vite-plugin`, Zod validation (`@hono/zod-validator`), PBKDF2-SHA256 Web Crypto authentication, HttpOnly D1 sessions, magic-byte validated R2 uploads (`/media/*`), and D1 migrations (`migrations/0001`–`0006`).

## Owner Studio CMS (`/admin`)

Open `/admin`, or use the small `Site login` link in the footer:
- Edit personal profile details, focal-cropped portrait photography (`4:5`), and Resume PDF (`/admin/profile`).
- Manage Projects, screenshots, technologies, and auto-generated project slots (`/admin/projects`).
- Manage Certificates/PDFs, verification links, and auto-generated certificate slots (`/admin/certificates`).
- Manage domain Skills, Experience, Achievements, Visitor Inquiries, and Settings (`/admin/skills`, `/admin/experience`, `/admin/messages`, `/admin/settings`).

## Narration

Visitors can listen to an introduction and to an overview and full walkthrough of every project. Each recording has a matching transcript. The MP3 files are made once with an open-source voice model and stored in `public/audio`, so the site needs no speech service or API key. To change a script or voice, see [docs/NARRATION.md](docs/NARRATION.md).

## Images: committed files and uploads

There are two sources, and `mediaUrl()` in `src/shared/placeholders.ts` handles both:

- **Committed files** in `public/portfolio/{certificates,projects,events,profile}`. The database stores their path, such as `/portfolio/certificates/name.webp`. They ship with every clone and deploy.
- **CMS uploads** in R2, served from `/media/<key>`. These exist only in the environment where they were uploaded. Local uploads live in `.cloudflare/state`, which Git ignores.

Each committed image needs a small copy named `name-thumb.webp` beside it. Remove personal identifiers and photo metadata before committing. `npm test` fails if the database refers to a file that is missing.

Originals belong in `_portfolio_reference/`, which Git ignores.

## Local Setup

Requires Node.js 22.19 or newer. Older versions fail in `npm test`, `npm run typecheck` and `npm run build`.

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

4. Initialize your owner credentials at `http://localhost:5173/admin/setup` (or with `npm run admin:reset`).

## Verification Commands

- Typecheck: `npm run typecheck`
- Workers runtime tests (`@cloudflare/vitest-plugin`): `npm test`
- Production build: `npm run build`
- Try the production build locally: `npx vite build --mode preview`, then `npm run preview`. The `preview` mode uses the same migrated local database as `npm run dev`
- Dry-run Worker packaging: `npx cf deploy --dry-run`

## Deploying to Cloudflare Workers

This site needs Cloudflare Workers and D1, so it does not run on Vercel. `vercel.json` turns off automatic Vercel builds.

R2 is optional and only needed for file uploads in the CMS. It is off on the live site. To turn it on, enable R2 in the Cloudflare dashboard, create the bucket `portfolio-media`, set `PRODUCTION_R2_ENABLED` to `true` in `cloudflare.config.ts` and deploy again.

Migration `0006` replaces the seeded profile, project, certificate, achievement and experience rows. If the live site was edited through the CMS, export the remote D1 database first and compare.

1. Sign in via `npx cf auth login`.
2. Apply remote D1 migrations (`npx cf d1 migrations apply <REMOTE_D1_DATABASE_ID>`) before the new code goes live, because the code reads columns that `0006` adds. Then run `npm run deploy`.
3. The first deployment needs the setup token: put `ADMIN_SETUP_TOKEN=<a long random value>` in `.dev.vars.production` and run `npx cf deploy --secrets-file .dev.vars.production`.

For daily use, password resets and account safety, see [docs/OWNER_GUIDE.md](docs/OWNER_GUIDE.md).
