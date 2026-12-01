# Al-Imran Wood Works — website

The digital showroom for **Al-Imran Wood Works**, Lahore: a photography-led portfolio of nine collections (doors, kitchen
cabinets, wardrobes, beds, sofas, dewan, study tables, tables, LCD cabinets) with product pages and WhatsApp enquiries.
There is no cart, checkout or login. Design rules: `docs/DESIGN-SYSTEM.md`.

## Run it

```bash
npm install
cp .env.example .env.local      # then fill in the values below
npm run dev                     # http://localhost:3000
```

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Business WhatsApp number, international format (e.g. `92XXXXXXXXXX`). **Empty = enquiry sheet shows a safe "line being configured" state.** |
| `NEXT_PUBLIC_SITE_URL` | Production origin (no trailing slash). Used for canonicals, sitemap, OG and links in WhatsApp messages. Until set, robots.txt blocks crawling. |
| `NEXT_PUBLIC_LABEL_PLACEHOLDERS` | `false` hides "photograph pending / representative image" captions (keep `true` until real photos exist). |
| `WORDPRESS_API_URL` | WordPress admin to pull content from (e.g. `http://localhost/al-imran-cms`). **Empty = static content in `src/data`.** See [WordPress admin](#wordpress-admin-headless-cms). |
| `CMS_REVALIDATE_SECRET` | Instant publishing: the secret shown in WordPress → Settings → Website (headless). Without it, content changes need a rebuild (Deploy Hook). |

## WordPress admin (headless CMS)

Products, collections, journal articles, projects, site page wording/photos and business details are edited in
WordPress. WordPress is only the admin: visitors get the Next.js site on Vercel.

```
WordPress (any PHP host)                       Next.js on Vercel
  plugin wordpress/aiw-cms                       build: scripts/cms-pull.mjs → snapshot + public/cms-media/
  GET /wp-json/aiw/v1/content  ◀── cached ─────   every page: await loadCms()  (src/lib/cms-runtime.ts)
  on save → POST /api/revalidate ─────────────▶   expires the cache: next visit shows the change (seconds)
  Business details → Vercel Deploy Hook ──────▶   full rebuild (WhatsApp number etc. are in client scripts)
                                                 src/data/cms.ts + src/data/pages.ts lay WordPress over the defaults
```

| Edited in WordPress | Where | Notes |
|---|---|---|
| Products | **Products** | Name, slug, collection, range / door styles, model number, descriptions, features, material…, featured, Media Library photos, related, SEO. Photos left empty keep the ones in the code. New products appear automatically. A product needs a range (or, for doors, a style) or it is hidden, as before. |
| Collections | **Collections** | The nine collections: name, menu label, intro, hero, gallery, SEO. They cannot be added or removed (their URLs and filters are in the code). |
| Journal | **Journal** (Posts) | Title, standfirst, category, featured image (cover), date, body. In the body, *Heading* blocks and *Separator* blocks start sections; paragraphs and lists are supported. |
| Business details | **Settings → Business details** | Email, phone, address, opening hours (shown on /contact when filled), WhatsApp number, Instagram/Facebook. |
| Site pages | **Site pages** | Wording and photos of Home, About, Contact, the Bespoke process steps and the Projects intro (`src/data/pages.ts` holds the defaults). Empty field = the site's default. Titles break at each new line; steps are one per line, `Title \| Text`. |
| Projects | **Projects** | Completed work: title, type, location, summary, story, materials, cover (required), more photos, related collections. Listed on /projects with a page each. |

Rules: WordPress wins when it has products/articles; if it returns none, the static data is used. Without
`WORDPRESS_API_URL` nothing changes. `npm run build` **fails** if WordPress is configured but unreachable, so a deploy
never silently reverts to old content (Vercel keeps the previous deployment live). In production every page reads
WordPress through Next's data cache (tag `cms`); WordPress calls `POST /api/revalidate` (header `x-cms-secret`) after a
save, so changes are live within seconds, new products and projects included. If WordPress is down, pages keep the last
content. `npm run dev` uses the snapshot and re-pulls every 5 seconds (`CMS_WATCH_SECONDS`).

### Local setup (XAMPP)

1. Download WordPress from wordpress.org, unzip to `C:\xampp\htdocs\al-imran-cms`, create a MySQL database (e.g.
   `al_imran_cms` in phpMyAdmin) and open `http://localhost/al-imran-cms` to install.
2. Copy (or junction-link) `wordpress/aiw-cms` into `wp-content/plugins/` and activate **Al-Imran CMS (headless)**.
3. Settings → Permalinks → *Post name* (pretty REST URLs).
4. In this repo: `npm run cms:seed` (writes `cms-seed.json` from the current static content), then in WordPress
   **Tools → Al-Imran import** → upload it. Re-importing skips existing records unless *Overwrite* is ticked.
5. `.env.local`: `WORDPRESS_API_URL=http://localhost/al-imran-cms`, then `npm run dev`.
6. Optional: Settings → Website (headless) → *Website URL* `http://localhost:3000` sends visitors of the WordPress
   front end to the site.

### Production

1. Host WordPress on any PHP 8+ / MySQL host (e.g. `cms.<domain>`) with HTTPS, then repeat steps 2–4 (or migrate the
   local database with a plugin such as *All-in-One WP Migration*).
2. Vercel → Project → Settings → Environment Variables: `WORDPRESS_API_URL=https://cms.<domain>`.
3. WordPress → Settings → Website (headless): set *Website URL*, and copy *Instant publishing secret* into Vercel as
   `CMS_REVALIDATE_SECRET`, then redeploy once. Saves are then live within seconds.
4. Vercel → Settings → Git → **Deploy Hooks**: create one for `main` and paste it into *Vercel Deploy Hook URL*. It
   rebuilds the site when Business details change (or on every save if instant publishing is not set up).
5. Set *Settings → Reading → Discourage search engines* in WordPress: only the Next.js site should be indexed.

## Check & test

```bash
npm run typecheck        # TypeScript (strict)
npm run lint             # ESLint (next/core-web-vitals + typescript)
npm test                 # Vitest unit tests — WhatsApp message/URL logic, catalogue integrity
npm run build            # production build
npx playwright test      # E2E: navigation + link crawl, catalogue filters, WhatsApp (pending + configured),
                         # axe accessibility, motion safety, responsive 320–1920px
REVIEW_SHOTS=1 npx playwright test responsive   # also saves full-page review screenshots
```

Playwright builds and starts two production servers: `:3100` (no WhatsApp number) and `:3200` (fictional test number
`+1 555-555-0100`). Set `E2E_DEV=1` to test against `next dev` instead (slower and prone to navigation timeouts).
No test opens wa.me or sends a message.

## Where things live

| Path | What |
|---|---|
| `src/config/site.ts` | **All business facts** (verified or `null`). |
| `src/data/categories.ts`, `src/data/products.ts` | Catalogue: nine categories; doors have two facets (type `?sub=`, style `?style=`); products. |
| `src/data/journal.ts` | Journal articles (drafts for client review). |
| `src/data/assets.ts` | **Media registry**. Every image slot, its status and alt text. Swap in real photos here. |
| `src/data/stock-photos.ts` | Licensed photo records (Unsplash, Pexels, Wikimedia CC BY-SA), credited at `/credits`. |
| `src/lib/catalogue.ts`, `src/lib/content.ts` | Published-only data queries (drafts can never leak). |
| `src/lib/whatsapp.ts` | Number normalisation, message builder, wa.me URL builder. |
| `src/components/` | `layout/` header, menu, footer · `home/` hero + the five homepage sections · `collections/` listing with visual filters, category tiles · `products/` · `editorial/` · `enquiry/` WhatsApp sheet · `motion/` GSAP orchestration · `ui/` Plate, Rail, Breadcrumbs · `art/` placeholder drawings |
| `src/data/cms.ts`, `src/data/cms-business.ts`, `src/data/pages.ts`, `src/lib/cms-runtime.ts`, `src/app/api/revalidate` | WordPress content laid over the static data and page defaults; live refresh (snapshots are git-ignored). |
| `wordpress/aiw-cms/` | WordPress plugin: content model (incl. site pages, projects), admin fields, `/wp-json/aiw/v1/content`, seed import, instant-publish ping and deploy hook. |
| `scripts/` | `cms-pull.mjs` / `cms-export-seed.mjs` (WordPress), texture generator, asset-manifest / catalogue-register generators, screenshot & audit tools. |
| `docs/` | `DESIGN-SYSTEM.md`, `ASSET-MANIFEST.md`, `BUSINESS-DETAILS.md`, `CATALOGUE-REGISTER.md`. |

## Common edits

- **Add a product:** add an entry in `src/data/products.ts` (category + a published type/range and/or door styles). It appears in its
  category page, filters, sitemap and related products automatically.
- **Publish a draft subcategory:** confirm with the business, then set `verification: "business-confirmed"`, `publication: "published"`.
- **Replace a photo:** see "How to add real photography" in `docs/ASSET-MANIFEST.md`.
- **Regenerate docs:** `node scripts/asset-manifest.mjs` and `node scripts/catalogue-register.mjs`.

Stack: Next.js 16 (App Router) · React 19 · TypeScript 6 · Tailwind CSS 4 · GSAP + ScrollTrigger · Playwright · Vitest.
