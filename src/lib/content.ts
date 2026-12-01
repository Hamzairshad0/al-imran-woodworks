import { articles as staticArticles } from "@/data/journal";
import { cmsVersion, withCmsArticles } from "@/data/cms";
import type { JournalArticle } from "@/types/catalogue";

/**
 * Editorial queries. Pages read journal articles only through these helpers so that
 * drafts can never leak into rendered pages, links or the sitemap.
 */

// WordPress journal posts (when configured) replace the static articles, recomputed when they change. See src/data/cms.ts.
let memo: { version: number; articles: JournalArticle[] } | null = null;
function source(): JournalArticle[] {
  if (!memo || memo.version !== cmsVersion()) memo = { version: cmsVersion(), articles: withCmsArticles(staticArticles) };
  return memo.articles;
}

const isPublished = <T extends { publication: string }>(x: T) => x.publication === "published";

// Journal ----------------------------------------------------------------------------------------

/** Newest first; data order breaks ties. */
export function getArticles(): JournalArticle[] {
  return source()
    .filter(isPublished)
    .map((a, i) => ({ a, i }))
    .sort((x, y) => y.a.date.localeCompare(x.a.date) || x.i - y.i)
    .map(({ a }) => a);
}

export function getArticle(slug: string): JournalArticle | undefined {
  return getArticles().find((a) => a.slug === slug);
}

export function getRelatedArticles(article: JournalArticle, limit = 3): JournalArticle[] {
  const all = getArticles().filter((a) => a.slug !== article.slug);
  const picked: JournalArticle[] = [];
  const add = (a: JournalArticle | undefined) => {
    if (a && !picked.some((x) => x.slug === a.slug) && picked.length < limit) picked.push(a);
  };
  article.related.forEach((slug) => add(all.find((a) => a.slug === slug)));
  all.filter((a) => a.category === article.category).forEach(add);
  all.forEach(add);
  return picked;
}

export function articleHref(slug: string) {
  return `/journal/${slug}`;
}

/** "15 October 2026" — fixed locale and UTC so server and client agree. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
