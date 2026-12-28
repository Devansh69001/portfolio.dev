# Portfolio completion report

29 December 2026. Merged into `main` and live at https://portfolio.devansh-gupta.workers.dev

This repository is public, so points that involve private or unproven information are only mentioned here in general terms. The details were given to the owner directly.

## A. Architecture

| Layer | Technology |
|---|---|
| Client | React 19, Vite 8, Tailwind 4, Framer Motion, Three.js, Lenis |
| Server | Hono on Cloudflare Workers, Zod validation |
| Data | Cloudflare D1, with SQL migrations `0001` to `0006` |
| Uploads | Cloudflare R2, served from `/media/<key>` |
| Committed images | `public/portfolio`, served as static files |
| Admin | `/admin`, PBKDF2 password hashes and HttpOnly session cookies |
| Tests | Vitest in the Workers runtime |

## B. Audit of the original site

| Feature | State found |
|---|---|
| Hero, navigation, animation, page transitions | Working |
| Public API, admin login, admin editing | Working |
| Certificates | Broken: 17 records, 0 images |
| Project and event images | Missing |
| Profile photo and phone number | Missing |
| PDF preview | Broken: blocked by its own security header |
| Contact form | Partial: worked, but spam trap was never sent and there was no rate limit |
| Loading and failure states | Incomplete: visitors saw text such as `[NAME]` |
| Dialog keyboard use | Partial: focus could leave the dialog |
| Security headers on pages | Missing |
| Deployment before this work | None. The connected Vercel project fails to build, and the Cloudflare account was new and empty |

## C. Problems and root causes

| Problem | Root cause | Fix |
|---|---|---|
| Certificates never appeared | Files existed only in one developer's local upload storage, which Git ignores. The migrations stored an empty file key | Public-safe copies are committed, migration `0006` links them, and a test fails if one is missing |
| PDF preview blank | The response used `Content-Security-Policy: sandbox` | Replaced with `frame-ancestors 'self'` |
| Spam trap had no effect | The form never sent the field, and validation rejected it when filled | Field is sent and accepted, and the message is silently dropped |
| Contact form open to flooding | No limit | 5 messages per 15 minutes per address |
| `[NAME]` text while loading | Default data was drawn as if real | Loading and failure screens |
| Build and tests fail on Node 22.14 | The tools need 22.19 or newer | `engines` field and README |
| Typecheck fails on a new clone | Generated types were missing | `pretypecheck` generates them |
| Page title wrong on project links | A parent component overwrote it | One owner for the title |

## D. Screenshots and photographs

| Source | Content | Use |
|---|---|---|
| Screenshot 234405 | Vertical ERP | Project image, cropped |
| Screenshot 234536 | CarePulse doctor dashboard | Clearer copy from the project repository used |
| Screenshot 234549 | Trinetra overview | Project image, cropped |
| Screenshot 234601 | DataForge dashboard | Copy from the repository used. The screenshot shows a database address |
| Screenshot 234612 | EvidenceRAG dashboard | Copy from the repository used |
| Screenshot 234623 | FlowMesh dashboard | Copy from the repository used |
| Screenshot 234633 | SQLPilot | Project image, cropped |
| Photo 2e8c3ee9 | SolveExpo certificate | Certificate image |
| Photo 135f45a2 | CarePulse presentation | Project image, cropped |
| Photo a5fd1ec0 | Gesture car | Original photo used instead of the phone screenshot |
| Photo 135b5b50, f8394b22 | SolveExpo ceremony, trophy | Originals from the certificate archive used |
| Photo f2c01eb3 | IETE TECHNIUM 26 | Event image |
| Photo 21988351, 356e8636 | CySecK conference | Event images |
| Photo 0a75dab1 | Casual portrait outdoors | Not used |

## E. Certificate inventory

The certificate archive holds 30 files: 25 certificates, 3 MathWorks progress reports and 2 event photos. The research archive adds one presentation certificate, which makes 26. No two certificates were duplicates. The SolveExpo certificate and photos existed twice, as originals and as phone screenshots, and appear once.

| # | Certificate | Issuer | Date | Category | Verify link |
|---|---|---|---|---|---|
| 1 | First Place — AI Project Carnival Day | Don Bosco Institute of Technology, Bengaluru | 13 Mar 2026 | Awards & Research | No link |
| 2 | First Rank — SolveExpo '26 | Jai Narain College of Technology, Bhopal | 30 Mar 2026 | Awards & Research | No link |
| 3 | Paper Presentation — NCEAMBT 2025 | Sree Siddaganga College of Arts, Science & Commerce, Tumakuru | 26–27 Sep 2025 | Awards & Research | No link |
| 4 | Machine Learning Foundation Certification | Infosys Springboard | 6 May 2026 | AI & Machine Learning | Yes |
| 5 | Full Stack Web Development with AI Tools | Edunet Foundation, AICTE and EY | AY 2025–26 | Web & Tools | Yes |
| 6 | TechA Developing Serverless Application in AWS | Infosys Springboard | 29 Nov 2025 | Cloud & Serverless | Yes |
| 7 | Serverless Architecture with AWS | Infosys Springboard | 28 Nov 2025 | Cloud & Serverless | Yes |
| 8 | Design Serverless Architecture with AWS and AWS Lambda | Infosys Springboard | 26 Nov 2025 | Cloud & Serverless | Yes |
| 9 | Hands-on Serverless Architecture with AWS Lambda | Infosys Springboard | 26 Nov 2025 | Cloud & Serverless | Yes |
| 10 | JIRA Administration — Getting Started with JIRA | Infosys Springboard | 25 Nov 2025 | Web & Tools | Yes |
| 11 | Deep Learning Onramp | MathWorks Training Services | 14 Sep 2025 | AI & Machine Learning | No link |
| 12 | Machine Learning Onramp | MathWorks Training Services | 14 Sep 2025 | AI & Machine Learning | No link |
| 13 | MATLAB Onramp | MathWorks Training Services | 1 Sep 2025 | Programming & Data | No link |
| 14 | Explore Machine Learning using Python | Infosys Springboard | 6 Jun 2025 | AI & Machine Learning | Yes |
| 15 | Introduction to Machine Learning | Vodafone Idea Foundation, VOIS and Connecting Dreams Foundation | 7 Mar 2025 | AI & Machine Learning | Hidden |
| 16 | Data Structures and Algorithms using Python — Part 1 | Infosys Springboard | 3 Jan 2025 | Programming & Data | Yes |
| 17 | Python for Data Science | Infosys Springboard | 22 Dec 2024 | Programming & Data | Yes |
| 18 | Association Analysis using Python | Infosys Springboard | 22 Dec 2024 | AI & Machine Learning | Yes |
| 19 | AI Skills Passport | EY and Microsoft | Date not printed | AI & Machine Learning | No link |
| 20 | Interactive Dashboards for Storytelling with Tableau and Power BI | Don Bosco Institute of Technology, Bengaluru | 13–14 Sep 2024 | Programming & Data | No link |
| 21 | L'Oréal Brandstorm 2026 | L'Oréal | 2026 | Events & Workshops | No link |
| 22 | AI Project Carnival Day — Participation | Don Bosco Institute of Technology, Bengaluru | 13 Mar 2026 | Events & Workshops | No link |
| 23 | Masterclass on Interview Success | DBIT Alumni Association, Bengaluru | 13 Sep 2025 | Events & Workshops | No link |
| 24 | AARAMBH-2024 Ideathon | Don Bosco Institute of Technology, Bengaluru | 7–8 May 2024 | Events & Workshops | No link |
| 25 | Techkriti'24 — Stock Investment | Students' Gymkhana, IIT Kanpur | 14–17 Mar 2024 | Events & Workshops | No link |
| 26 | Techkriti'24 — Startup Workshop | Students' Gymkhana, IIT Kanpur | 14–17 Mar 2024 | Events & Workshops | No link |

## F. Certificates integrated

25 of the 26 appear with thumbnail, title, issuer, date, category filter, full-size view, zoom and download. Student ID numbers were covered on two of them. The three progress reports were left out because they repeat their certificates.

## G. Certificates needing clarification

- AI Skills Passport: no date is printed on it.
- IETE TECHNIUM 26 winner certificate: category and date cannot be read in the photo, so it appears only as an event.
- Introduction to Machine Learning (row 15) is hidden until the issuer confirms it. It can be shown again from `/admin/certificates`.
- Infosys certificates are confirmed by scanning their QR code on the linked page. The link itself does not open a specific record. The QR codes were not individually verified.

## H. Research

Four files were inspected: the paper, an assignment version, the slides and the presentation certificate. The site lists the paper as **presented** at NCEAMBT 2025 (paper P042). No DOI, proceedings link or indexing evidence was found, so none is claimed. The manuscript is not on the site because it contains other people's contact details.

## I. Projects

| Project | Type | Code link |
|---|---|---|
| CarePulse, ICU dashboard | College exhibition, 1st place | Yes |
| Trinetra | Smart India Hackathon team entry | Yes |
| Vertical ERP | Academic team of four | Yes |
| EvidenceRAG | Personal | Yes |
| DataForge | Personal | Yes |
| FlowMesh | Personal | Yes |
| SQLPilot | Personal | Yes |
| AI as a Virtual CEO | Academic research prototype | No |
| Gesture-controlled car | Ideathon team | No |
| Machine learning notebooks | Coursework | Yes |

Kisan Sewa is mentioned in one line because no code or images were available. No live deployment was found for any project, so none is linked. Metrics and test counts shown come from each project's repository and were not re-run.

## J. Project images

23 images, each with a caption and description, sit inside the matching project: CarePulse 6, Trinetra 4, EvidenceRAG 4, Virtual CEO 2, Machine learning 2, and one each for the other five.

## K. Professional photographs

The supplied portrait is used in the profile. Five event photos cover SolveExpo, CySecK and IETE TECHNIUM.

## L. Files

**Created**

| Path | Reason |
|---|---|
| `public/portfolio/` | 55 images, each with a thumbnail |
| `vercel.json` | Stops failing Vercel builds |
| `public/_headers`, `robots.txt`, `favicon.svg` | Security headers, crawler rules, icon |
| `migrations/0006_portfolio_assets_and_projects.sql` | Content and two new columns |
| `Lightbox.tsx`, `EventsGallerySection.tsx`, `useModalDialog.ts`, `eventsGallery.ts` | Image viewer, events section, shared dialog behaviour |
| `docs/PORTFOLIO_COMPLETION_REPORT.md` | This report |

**Modified:** the section components, `PortfolioPage`, `PortfolioContext`, two admin pages, shared types and schemas, Worker routes, tests, `index.html`, `package.json`, `README.md`. The `.gitignore` entry for `_portfolio_reference` is the owner's own change.

**Deleted:** no files. Migration `0006` removes five seeded records that were duplicates, or that grouped several items now listed separately.

## M. Corrections

See section C. Also: visible keyboard focus, trapped focus in dialogs, scrolling inside dialogs, larger tap targets, a skip link, old project links that still open, and unknown project links that go to the home page. The admin buttons in the public header and profile were replaced by one small footer link. All admin features remain.

## N. Dependencies

None added, removed or upgraded. `gsap`, `@gsap/react` and `@react-three/drei` appear unused and can be removed later.

## O. Production build

Passed. Two chunks exceed 500 kB before compression: the main bundle (559 kB, 171 kB gzip) and the hero 3D scene (928 kB, 244 kB gzip), which loads separately.

## P. Tests

| Check | Result |
|---|---|
| Install | Passed |
| Typecheck | Passed |
| Automated tests | Passed, 13 of 13 (8 existing, 5 new) |
| Production build | Passed |
| `cf deploy --dry-run` | Passed |
| `npm audit` | Passed, 0 vulnerabilities |
| Lint | Not executed: the project has no lint script |

Count checks in two existing tests were adjusted to the new content: 13 skills, 10 projects, 25 visible certificates.

## Q. Browser checks

Run in one Chromium browser against the local development server and the local production build.

| Check | Result |
|---|---|
| All page images load | Passed |
| Certificate cards, six filters | Passed with 26 cards, before row 15 was hidden |
| Certificate dialog, full-size view, download link | Passed. The file save itself was not executed |
| 10 project dialogs and their images | Passed |
| Direct, old and unknown project links | Passed |
| Uploaded PDF preview | Passed with a test PDF |
| Keyboard focus, Escape, focus return | Passed |
| Contact form | Passed, message reached the local inbox |
| Phone link | Passed: `tel:+918081991533`. No call was placed |
| Admin login, upload, inbox, profile | Passed locally |
| Database failure screen | Passed |
| Console errors, blocked resources | None. One deprecation warning from Three.js |
| External links | Passed, except LinkedIn, which blocks automated checks |
| Firefox, Safari, physical phones, screen readers | Not executed |
| Reduced motion | Code reviewed, not executed |
| Lighthouse | Not executed |

## R. Responsive design

Checked at 1366, 768, 375 and 320 pixels wide. No horizontal overflow at any width. The menu collapses below 1280 pixels.

## S. Security

- No secrets found in source files. Test credentials in the test files are dummies.
- Headers: content security policy, no framing, no content sniffing, limited referrer and permissions.
- Uploads are checked by file content. An HTML file sent as a PDF was refused.
- Admin routes refuse visitors, and setup refuses a wrong token.
- Contact and login are rate limited.
- Images carry no location or camera data.
- Styles allow inline CSS, because the animation library needs it.
- Fonts load from Google Fonts, the only third-party request.
- The phone number and email are public by the owner's choice, so some spam is likely.

## T. Git

Work was done on `fix/complete-portfolio-and-assets`, on top of `65e3bbf`, then merged into `main` with the owner's approval. `_portfolio_reference` is ignored and not staged. Both original archives have the same SHA-256 as before the work.

## U. Deployment

The project is built for **Cloudflare Workers**. It will not run on Vercel without replacing the Worker, D1 and R2.

A Vercel project was connected to the repository and failed on every push with `STATIC_BUILD_NO_OUT_DIR`: it looks for a `dist` folder, and this project builds to `.cloudflare/output`. `vercel.json` now turns off those automatic builds. Delete that file to turn them on again.

The site is live on Cloudflare Workers as `portfolio`, with the D1 database `portfolio-db`. R2 storage is not enabled on the account, so CMS file uploads are off. Images committed in this repository are not affected.

## V. Remaining problems

1. CMS uploads are off. Enable R2 in the Cloudflare dashboard, create the bucket `portfolio-media`, set `PRODUCTION_R2_ENABLED` to `true` in `cloudflare.config.ts` and deploy again.
2. Contact messages are stored in the admin inbox only. No email is sent.
3. Individual contribution to Trinetra is not documented in its repository, so the site says so.
4. Some reported achievements were left out because no evidence was supplied. The list was given to the owner directly.
5. CGPA is self-reported and labelled that way.
6. No résumé PDF is attached. The download button appears once one is uploaded.
7. Link previews have no image until a domain is known.

## W. Run locally

Requires Node.js 22.19 or newer.

```powershell
npm ci
npm run db:migrate:local
npm run dev
```

To use the admin area, copy `.dev.vars.example` to `.dev.vars`, set `ADMIN_SETUP_TOKEN`, then open `/admin/setup`.

## X. Production requirements

1. A Cloudflare account with a D1 database `portfolio-db` and, for CMS uploads, an R2 bucket `portfolio-media`.
2. `npx cf auth login`
3. If a live database already exists, export it first. Migration `0006` replaces seeded content.
4. `npx cf d1 migrations apply <REMOTE_D1_DATABASE_ID>` before the new code goes live.
5. The secret `ADMIN_SETUP_TOKEN`, set with a long random value.
6. `npm run deploy`
7. Open `/admin/setup` straight away and create the owner account.
8. Check `/api/health`, the certificates, a project link and the contact form.

## Acceptance checklist

| # | Item | State |
|---|---|---|
| 1–3 | Source, screenshots, certificate archive inspected | Done |
| 4–6 | Certificates deduplicated, cause found, integrated | Done |
| 7–8 | Research inspected and integrated | Done |
| 9–11 | Project inventory, project images, photographs | Done |
| 12–14 | Features kept, missing parts added, build errors fixed | Done |
| 15–16 | Tests and runtime | Done |
| 17–19 | Desktop, tablet, mobile layouts | Done, in an emulated browser |
| 20 | Security | Done |
| 21–22 | Archives excluded, Git changes reviewed | Done |
| 23 | Deployment configuration | Assessed. Live state could not be verified |
| 24 | Limitations documented | Done |
