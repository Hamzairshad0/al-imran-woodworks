#!/usr/bin/env node
/**
 * Pulls content from the WordPress admin (headless CMS) into the website.
 *
 *   node scripts/cms-pull.mjs            # predev: on failure, warn and keep the last snapshot
 *   node scripts/cms-pull.mjs --strict   # prebuild: on failure, stop the build (the live site is left as it is)
 *   node scripts/cms-pull.mjs --ensure   # postinstall: only create empty snapshots if missing
 *   node scripts/cms-pull.mjs --watch    # npm run dev: re-pull every 5s (CMS_WATCH_SECONDS) while next dev runs
 *
 * Reads WORDPRESS_API_URL (e.g. http://localhost/al-imran-cms) from the environment / .env*.local.
 * Writes src/data/cms-snapshot.json and src/data/cms-business.json (both git-ignored) and downloads
 * Media Library photos into public/cms-media/, so the site serves them itself.
 * Without WORDPRESS_API_URL both snapshots are `{}` and the site uses its static data.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT = path.join(root, "src/data/cms-snapshot.json");
const BUSINESS = path.join(root, "src/data/cms-business.json");
const MEDIA_DIR = path.join(root, "public/cms-media");

const args = new Set(process.argv.slice(2));
const write = (file, data) => writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

if (args.has("--ensure")) {
  for (const file of [SNAPSHOT, BUSINESS]) if (!existsSync(file)) write(file, {});
  process.exit(0);
}

nextEnv.loadEnvConfig(root, process.env.NODE_ENV !== "production");
const base = (process.env.WORDPRESS_API_URL ?? "").trim().replace(/\/+$/, "");

if (!base) {
  write(SNAPSHOT, {});
  write(BUSINESS, {});
  console.log("[cms] WORDPRESS_API_URL not set: using the static content in src/data.");
  process.exit(0);
}

/** Every Asset ({ status, src, … }) in the payload whose src is a WordPress URL. */
function* remoteAssets(node) {
  if (Array.isArray(node)) for (const x of node) yield* remoteAssets(x);
  else if (node && typeof node === "object") {
    if (typeof node.status === "string" && typeof node.src === "string" && /^https?:\/\//.test(node.src)) yield node;
    for (const v of Object.values(node)) yield* remoteAssets(v);
  }
}

async function download(url) {
  const name = path.basename(new URL(url).pathname).replace(/[^\w.-]/g, "_");
  const file = `${createHash("sha1").update(url).digest("hex").slice(0, 10)}-${name}`;
  const dest = path.join(MEDIA_DIR, file);
  if (!existsSync(dest)) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} downloading ${url}`);
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  }
  return `/cms-media/${file}`;
}

/** Writes `data` to `file` only when it differs, so `next dev` reloads only on real changes. */
function writeIfChanged(file, data) {
  const text = JSON.stringify(data, null, 2) + "\n";
  if (existsSync(file) && readFileSync(file, "utf8") === text) return false;
  writeFileSync(file, text);
  return true;
}

async function pull() {
  const url = `${base}/wp-json/aiw/v1/content`;
  const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${url}`);
  const data = await res.json();
  if (!data || data.version !== 1) throw new Error(`unexpected response from ${url} (is the "Al-Imran CMS" plugin active?)`);
  delete data.generatedAt; // changes on every request; not used by the site

  mkdirSync(MEDIA_DIR, { recursive: true });
  const local = new Map();
  for (const a of remoteAssets([data.categories, data.products, data.articles, data.pages, data.projects])) {
    if (!local.has(a.src)) local.set(a.src, await download(a.src));
    a.src = local.get(a.src);
  }

  const { business = {}, ...content } = data;
  content.media = Object.fromEntries(local); // lets the live feed (instant publishing) reuse these local copies
  const changed = [writeIfChanged(BUSINESS, business), writeIfChanged(SNAPSHOT, content)].some(Boolean);
  return { changed, summary: `${data.products?.length ?? 0} products, ${data.categories?.length ?? 0} collections, ${data.articles?.length ?? 0} journal posts, ${local.size} media files` };
}

if (args.has("--watch")) {
  // `npm run dev`: re-pull every few seconds; next dev reloads the page when the snapshot changes.
  const every = Number(process.env.CMS_WATCH_SECONDS) || 5;
  console.log(`[cms] Watching ${base} for changes every ${every}s.`);
  let failing = false;
  for (;;) {
    try {
      const { changed, summary } = await pull();
      if (changed) console.log(`[cms] WordPress content changed: updated (${summary}).`);
      if (failing) console.log("[cms] WordPress is reachable again.");
      failing = false;
    } catch (err) {
      if (!failing) console.warn(`[cms] Could not reach WordPress (${err.message}); retrying.`);
      failing = true;
    }
    await new Promise((r) => setTimeout(r, every * 1000));
  }
}

try {
  const { summary } = await pull();
  console.log(`[cms] Pulled from ${base}: ${summary}.`);
} catch (err) {
  const message = `[cms] Could not pull content from WordPress (${base}): ${err.message}`;
  if (args.has("--strict")) {
    console.error(message);
    process.exit(1);
  }
  for (const file of [SNAPSHOT, BUSINESS]) if (!existsSync(file)) write(file, {});
  console.warn(`${message}\n[cms] Keeping the last snapshot.`);
}
