import { setCmsContent, type CmsSnapshot } from "@/data/cms";

/**
 * Instant publishing. In production, every page awaits `loadCms()` before reading content: it fetches
 * WordPress's feed through Next's data cache (tag "cms"), so the site makes one request to WordPress
 * per change, not per visitor. WordPress calls /api/revalidate when content is saved; the next visit
 * then re-renders with the new content — live in seconds, no rebuild.
 *
 * In development the build-time snapshot is used instead (refreshed every 5 s by `npm run dev`).
 * If WordPress is unreachable the last good content keeps being served.
 */
export const CMS_TAG = "cms";

export async function loadCms(): Promise<void> {
  const base = process.env.WORDPRESS_API_URL?.trim().replace(/\/+$/, "");
  if (!base || process.env.NODE_ENV !== "production") return;
  try {
    const res = await fetch(`${base}/wp-json/aiw/v1/content`, { cache: "force-cache", next: { tags: [CMS_TAG] } });
    if (!res.ok) return;
    const data = (await res.json()) as CmsSnapshot & { version?: number };
    if (data?.version === 1) setCmsContent(data);
  } catch {
    // keep the content we have
  }
}
