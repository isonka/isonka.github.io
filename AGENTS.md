# Agent guide — PT7 website

This document orients **SEO**, **Marketing**, and **Developer** agents working on this repository. Human maintainers can point automation or Cursor rules here so each agent knows scope, facts, and where to change things safely.

For day-to-day human setup, see [README.md](./README.md).

---

## 1. Project snapshot (all agents)

| Item | Detail |
|------|--------|
| **What this is** | Marketing site for **PT7** (PT7 Pilates Amsterdam) — Reformer Pilates, TRX, strength training, small groups and privates. |
| **Stack** | React 19, TypeScript, Vite 7, React Router 7. Static output in `dist/` after build. |
| **Production site** | `https://www.pt7.nl` (canonical URLs and structured data assume this host). |
| **Repo / hosting** | GitHub repo `isonka.github.io`; [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) deploys on push to `main` (and manual `workflow_dispatch`) to **GitHub Pages** (pt7.nl today) and to **Firebase Hosting** (`https://pt7-academy.web.app`, config in [`firebase.json`](./firebase.json); pt7.nl moves there later). Pull requests run the same build plus Lighthouse, and do not deploy. The trainee area has its own Hosting site and config ([`firebase.academy.json`](./firebase.academy.json), published from `dist-academy/`), deployed only when the repository variable `ACADEMY_HOSTING` is `on`. Neither Firebase config may hold `predeploy`/`postdeploy` commands (the deploy job refuses them); the CLI is locked in `tools/firebase-cli/`. |
| **Node** | `>=22.12.0` (CI uses Node 24; see `package.json` and workflow). |
| **Build** | `npm run build` runs TypeScript, Vite build, static route generation, and **Puppeteer prerender** for HTML snapshots (important for crawlers and first paint). |
| **SEO strategy** | [`docs/seo-strategy.md`](./docs/seo-strategy.md) — goals, keyword map, technical checklist, content plan, 90-day roadmap. Tick items off there as they ship; change decisions there first. |
| **AI / LLM context** | `public/llms.txt` — curated business facts; keep in sync when marketing facts change. |

**Do not** change production canonical base (`https://www.pt7.nl`) in SEO components unless the business explicitly moves domain — `SEOHead` hardcodes the OG image base URL.

---

## 2. Canonical facts (Marketing + SEO — cite consistently)

Use these in copy, meta, and structured data. If something changes in the real world, update **both** site content and `public/llms.txt` where applicable.

- **Brand**: PT7 (visible). SEO / schema name: PT7 Pilates. City form: PT7 Pilates Amsterdam.
- **Former name**: PT Studio 7 — same studio. JSON-LD `alternateName` only; never in live page copy, **except** the homepage `<title>` / meta description (`src/i18n/locales/{en,nl}/home.ts`), which keep it until Search Console shows "pt7" queries overtaking "pt studio 7". If asked about PT Studio 7, map it to PT7. 
- **Web**: `https://www.pt7.nl`  
- **Address**: Van Baerlestraat 76C, 1071 BB Amsterdam (Museumplein area)  
- **Email**: info@pt7.nl  
- **Phone**: +31 685 162693  
- **Social**: Instagram `@pt7amsterdam`; Facebook / LinkedIn company pages (see `public/llms.txt`)  
- **Positioning**: Boutique studio, small groups (site copy often mentions max 5), privates, pregnancy-friendly offering, English-Turkish friendly, expats and locals from museumplein area  

MindBody widget IDs (booking) are documented in README; Schedule/Pricing pages embed widgets — verify IDs there before editing.

---

## 3. SEO agent

### Role

Improve discoverability, correct metadata, structured data, sitemap, internal linking, and crawler-friendly output — without breaking the prerender pipeline or contradicting canonical URLs.

### Homepage (landing `/`)

The home route is implemented in **`src/pages/Home.tsx`**. SEO work here includes **`SEOHead`** / **`StructuredData`** on that page plus on-page signals: a single primary **`h1`**, logical heading levels, descriptive **`alt`** text, working **social preview image** paths under `public/`, internal links to key routes, and consistency with **`public/llms.txt`**. Cursor’s SEO project rule attaches to this file when you iterate on the home screen.

### Key files and patterns

| Area | Location |
|------|----------|
| Per-page title, description, keywords, canonical, OG/Twitter | `src/components/SEOHead.tsx` — consumed on each page; passes **absolute** `canonical` (typically `https://www.pt7.nl/...`). |
| JSON-LD | `src/components/StructuredData.tsx` + page-level usage. |
| Route manifest | `site/routes.ts` — **single source of truth** for public URLs, prerender flags, sitemap entries. Detail pages (blog, trainers, equipment, workouts) are derived from the data modules, so never list them by hand. Trainers, equipment and blog posts come from the PT7 Academy API at build time (`scripts/site-content.js`, key `SITE_BUILD_KEY`, written to `src/data/generated/`, not committed); `src/data/trainers*.ts`, `equipment*.ts` and `blog/index.ts` only re-export it. |
| Sitemap | Generated into `dist/sitemap.xml` by `scripts/generate-routes-manifest.js`. Edit `site/routes.ts`, not the XML. |
| Static routes for prerender | `scripts/generate-static-routes.js` — reads the manifest; only holds fallback shell meta for fixed pages. |
| Prerender | `scripts/prerender-static-html.js` — reads the manifest; uses Puppeteer, CI installs Chrome (see workflow). |
| Breadcrumbs | `src/components/Breadcrumbs.tsx` |
| Public hints | `public/llms.txt`, `index.html` default meta if any |
| Weekly SEO agent | `scripts/seo-agent/` + `.github/workflows/seo-weekly.yml`: GSC + GA4 → evaluates every title/description/content change as an experiment → PR that reverts losers, strengthens winners. History on the `seo-data` branch. See its README. |

### Route reference (sync with `src/App.tsx`)

Core paths include: `/`, `/pricing/`, `/intro/`, `/schedule/`, `/equipment/`, `/equipment/:slug/`, `/workouts/:slug/`, `/instructors/`, `/trainer/:slug/`, `/academy/`, `/blog/`, `/blog/:slug/`, `/congrats/`, `/classpass-offer/`, `/healthcare-providers/`, `/corporate/`, `/prenatal-pilates-amsterdam/`, `/pregnancy-pilates-amsterdam/`, `/private-pilates-amsterdam/`, `/trx-training-amsterdam/`, `/strength-training-amsterdam/`. Dutch mirrors live at `/…/nl/` for home (`/nl/`), pricing, intro, schedule, academy, opening-offer, and the four service landers (reformer, private, strength, TRX); Dutch blog posts with their own slug in the database (`text.nl.slug`, served as `pageSlug`) live at `/blog/<dutch-slug>/` instead of `/blog/<slug>/nl/`; trainer pages use full names (`/trainer/elif-arzu-ogan/`). When a trainer or Dutch blog slug changes in the database, add a 301 from the old address in `firebase.json`: the build refuses redirects to pages it doesn't have, and redirects that hide a page; copy is in `src/i18n/locales/{en,nl}/`, and in-app links should go through `localeHref()` (`src/i18n/locale.ts`) so NL pages link to NL mirrors. Prefer **trailing-slash** form in sitemap, canonicals, and internal links (GitHub Pages 301s bare paths to `/path/`). Legacy redirects: `/index.html` → `/`, `/congrats.html` → `/congrats/`, `/pregnancy-pilates-amsterdam/` → `/prenatal-pilates-amsterdam/` (canonical pregnancy/prenatal lander).

### Checklist when adding or renaming a page

1. Add route in `src/App.tsx` (and lazy import if following existing pattern).  
2. Add `SEOHead` + any `StructuredData` on the page.  
3. Add the path to `site/routes.ts` with sensible `changefreq` / `priority` — that one entry drives the static shell, the prerender snapshot, and `sitemap.xml`. New blog posts, trainers, equipment, and workouts need nothing here; they are derived from the data (trainers, equipment and blog posts are added in the PT7 Academy database, not in this repository).  
4. Run `npm run build` locally if possible; fix TypeScript and prerender errors.  
5. Align key claims with `public/llms.txt`.

### Guardrails

- Keep **one canonical URL** per page; avoid duplicate content across paths.  
- OG image defaults live under `public/assets/images/`; large social images should meet typical 1200×630 guidance (see `SEOHead` defaults).  
- Do not strip or bypass GTM / analytics in `index.html` unless explicitly requested by stakeholders — Marketing relies on these.
- **Head terms** (e.g. “pilates studio amsterdam”, “reformer pilates amsterdam”) past ~position 10 need **off-page authority and content depth**, not more schema or title tweaks. Treat link building / PR as a separate Marketing track; do not block metadata or indexing hygiene on it.
- Prefer **trailing-slash** paths in every internal `Link`, breadcrumb `path`, and `href`. Client `TrailingSlashNormalizer` + canonicals help, but bare URLs can still appear in Search Console — fix links at the source and confirm Google-selected canonicals in GSC.

---

## 4. Marketing agent

### Role

Messaging, offers, partner pages (e.g. ClassPass), campaign landing copy, trainer bios, blog content, pricing presentation, and consistency of brand voice — implemented in React pages/components and data modules.

### Where content usually lives

| Content type | Typical locations |
|--------------|-------------------|
| Home sections, hero, reviews | `src/pages/Home.tsx`, `src/styles/Home.css`, images under `public/assets/images/` |
| Pricing copy and packages | `src/pages/Pricing.tsx`, `src/styles/Pricing.css` |
| Schedule framing (widget is external) | `src/pages/Schedule.tsx` |
| Equipment catalog | `src/pages/Equipment.tsx`, `src/pages/EquipmentDetail.tsx`, `src/data/workouts.ts` / related data |
| Trainers list and detail | `src/pages/Trainers.tsx`, `src/pages/TrainerDetail.tsx`; content from the PT7 Academy database (`src/data/trainers.ts` re-exports it) |
| Blog | `src/pages/Blog.tsx`, `src/pages/BlogPost.tsx`; posts from the PT7 Academy database (`src/data/blog/index.ts` re-exports them); their images too: `public/assets/images/` keeps only the images other pages also use (for example the trainer photos on the home page), and the dev server serves the rest from `.site-content/images/` (`npm run content`). A kept image (a trainer photo, for example) can't be replaced in the database under the same file name: the build fails when the two differ, so give the new photo a new name (or replace both) |
| Workouts | `src/data/workouts.ts`, `src/data/workoutDetails.ts`, `src/pages/WorkoutDetail.tsx` |
| Academy / healthcare / pregnancy / city SEO landers | Matching files under `src/pages/` and co-located CSS in `src/styles/` |
| Footer / nav | `src/components/Footer.tsx`, `src/components/Navbar.tsx` |
| Cookie / consent copy | `src/components/CookieConsent.tsx` |
| Tracking helpers | `src/utils/gtmTracking.ts`, `src/utils/fbPixelTracking.ts` |

### Guardrails

- Match existing tone: professional, welcoming, clear; avoid unverifiable superlatives unless supported elsewhere on site or in `llms.txt`.  
- Any **price, legal, or medical** claim should be double-checked with stakeholders; pregnancy and healthcare pages need careful wording.  
- After copy changes that alter facts (hours, address, services), update **`public/llms.txt`** and any FAQ or structured data on affected pages.  
- Images: prefer WebP in `public/assets/images/`; repo includes `scripts/convert-to-webp.js` for batch work.

---

## 5. Developer agent

### Role

Feature work, refactors, performance, routing, build pipeline, dependencies, and bug fixes — preserving SEO and marketing instrumentation.

### Commands

```bash
npm install          # dependencies
npm run dev          # Vite dev server (default http://localhost:5173)
npm run lint         # ESLint
npm run build        # full production build + static routes + prerender
npm run build:only   # tsc + vite only (no prerender) — faster debug
npm run preview      # serve dist locally
npm run lighthouse   # after a production build: mobile + desktop budgets for / and /nl/
```

Deploy: merging to `main` triggers GitHub Actions; no separate `npm run deploy` needed for Pages if that workflow is enabled.

### Architecture notes

- **SPA + prerender**: Client-side routing with React Router; prerender writes static HTML for configured routes — understand both before changing hydration or root layout.  
- **GitHub Pages**: `RedirectHandler` in `src/App.tsx` reads `sessionStorage` for `ghPagesRedirect` (SPA fallback from `404.html` pattern). Do not remove without a replacement strategy.  
- **Vite**: `vite.config.ts` — `base: '/'` for root domain; change only if hosting path changes.  
- **Code splitting**: Many pages are `lazy()` loaded in `App.tsx`; keep Suspense boundaries coherent when adding routes.  
- **Trainee area** (`academy/trainee/index.html` + `src/trainee/`): signed-in pages for PT7 Academy trainees, a **separate page outside the SPA**, published at `academy.pt7.nl` (its own build step, `vite.trainee.config.ts`, into its own folder `dist-academy/`, which may hold only the trainee files: the build fails on anything else; it is not part of `dist/`, pt7.nl or `pt7-academy.web.app`; no router, no i18n). It loads **no third-party scripts** (no GTM, analytics, Mindbody, chatbot) and its build adds a strict Content-Security-Policy, so keep it that way: no `index.html` scripts, no imports from the SPA beyond `index.css` / `design.css` (owner, 2026-11-18). English only. Data comes from the PT7 Academy API at `/api` on the same address (Firebase Hosting forwards `/api/**`); a login is an HttpOnly `__session` cookie set by the API plus a per-login proof the page keeps and sends as `X-Session-Proof` (`src/trainee/proof.ts`, tested by `npm run trainee:test`). Images behind login must load with `fetch` and that header, never a plain `<img>`. Not indexed, not in `site/routes.ts` or the sitemap; link to it with its full address, never a router `Link`. Local development: run the API (pt7-academy repo) on port 4000; `npm run dev` serves the page at `/academy/trainee/` and forwards `/api` there (`PT7_API` to change it; point it only at localhost or an https address).  
- **Type safety**: Run `tsc -b` via build; fix types in `src/` and strict data modules.

### Guardrails

- Do not commit secrets; analytics IDs in `index.html` are public by nature but still treat config as intentional.  
- Puppeteer in CI: the workflow installs Chrome on every run (no caches: see `.github/workflows/seo-weekly.yml`); if build fails on prerender, check the Chrome install step and route list.  
- Respect `.nvmrc` / `engines` when advising Node version.

---

## 6. How agents should hand off work

1. **Developer** adds or changes routes and build behavior.  
2. **SEO** updates `SEOHead` / `StructuredData` and the `site/routes.ts` manifest (which drives sitemap + prerender).  
3. **Marketing** updates page copy, `blogPosts.ts`, `trainers.ts`, and `public/llms.txt` for outward-facing facts.

Any single change that spans areas should list touched files in the PR or automation summary so reviewers see SEO + content + code together.

---

## 7. Quick file index

| Path | Purpose |
|------|---------|
| `src/App.tsx` | Routes, lazy pages, GH Pages redirect handler |
| `src/components/SEOHead.tsx` | Meta, OG, Twitter, canonical |
| `src/components/StructuredData.tsx` | JSON-LD schemas |
| `site/routes.ts` | Route manifest: URLs, prerender flags, sitemap metadata |
| `public/llms.txt` | Consolidated brand/service facts for LLMs |
| `scripts/generate-routes-manifest.js` | Builds `.routes-manifest.json` + `dist/sitemap.xml` from the manifest |
| `scripts/generate-static-routes.js` | Static HTML shells for GitHub Pages |
| `scripts/prerender-static-html.js` | Static HTML generation |
| `.github/workflows/deploy.yml` | CI build, Lighthouse budgets, GitHub Pages and Firebase Hosting deploys |
| `firebase.json` | Firebase Hosting: `/api/**` to the PT7 Academy API, headers |
| `firebase.academy.json` | The trainee area's own Hosting site (`academy.pt7.nl`): only `dist-academy/`, `/api/**`, no framing, `no-cache` on its page |
| `scripts/seo-agent/` | Weekly SEO agent (collect, snapshot, evaluate, verify, Claude prompt) |
| `scripts/indexnow.js` | After each deploy to main, sends the pages that changed to IndexNow (Bing; ChatGPT search draws on it). Key file `public/dc2b01d8ef475dec6b1f09faa373d839.txt`: never delete or rename it |

---

*Last aligned with repository layout and README as of project state in-repo; update this file when deployment target, domain, or major information architecture changes.*
