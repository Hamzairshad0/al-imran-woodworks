#!/usr/bin/env node
/**
 * Exports the site's current static content (src/data, src/config/site.ts) as JSON, for the
 * "Import seed" screen of the Al-Imran CMS WordPress plugin (Tools → Al-Imran import).
 *
 *   node scripts/cms-export-seed.mjs > cms-seed.json
 *
 * Needs Node 22.18+ (built-in TypeScript type stripping). The `@/` alias is resolved here.
 */
import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const src = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src");

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const base = path.join(src, specifier.slice(2));
      const candidates = specifier.endsWith(".json") ? [base] : [".ts", ".tsx", "/index.ts"].map((ext) => base + ext);
      const file = candidates.find(existsSync);
      if (file) return next(pathToFileURL(file).href, context);
    }
    return next(specifier, context);
  },
  // JSON imported without an import attribute (as the bundler allows): serve it as a module.
  load(url, context, next) {
    if (url.endsWith(".json")) return { format: "module", source: `export default ${readFileSync(new URL(url), "utf8")};`, shortCircuit: true };
    return next(url, context);
  },
});

const { products } = await import("@/data/products");
const { categories } = await import("@/data/categories");
const { articles } = await import("@/data/journal");
const { resolveMedia } = await import("@/data/assets");
const { business } = await import("@/config/site");
const { PAGE_DEFAULTS } = await import("@/data/pages");
const isAssetId = (k, v) => typeof v === "string" && k.toLowerCase().includes("photo");

const resolveAll = (refs) => (refs ?? []).map(resolveMedia);

const seed = {
  version: 1,
  exportedAt: new Date().toISOString(),
  business: {
    email: business.email,
    phone: business.phone,
    address: business.location.address,
    openingHours: business.openingHours,
    whatsappNumber: null,
    instagramUrl: business.social.instagram.url,
    instagramHandle: business.social.instagram.handle,
    facebookUrl: business.social.facebook.url,
    facebookHandle: business.social.facebook.handle,
  },
  categories: categories.map((c) => ({
    ...c,
    hero: resolveMedia(c.hero),
    heroPortrait: c.heroPortrait && resolveMedia(c.heroPortrait),
    heroSecond: c.heroSecond && resolveMedia(c.heroSecond),
    heroLineup: c.heroLineup && resolveAll(c.heroLineup),
    gallery: resolveAll(c.gallery),
  })),
  products,
  articles: articles.map((a) => ({ ...a, cover: resolveMedia(a.cover) })),
  // Site pages with their current wording; photos resolved so WordPress can preview them.
  pages: Object.fromEntries(Object.entries(PAGE_DEFAULTS).map(([slug, fields]) => [slug, Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, isAssetId(k, v) ? resolveMedia(v) : v]))])),
};

process.stdout.write(JSON.stringify(seed, null, 2));
