import type { MetadataRoute } from "next";
import { loadCms } from "@/lib/cms-runtime";
import { getProjects } from "@/lib/projects";
import { getCategories, getProducts } from "@/lib/catalogue";
import { getArticles } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/** Published, indexable routes only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await loadCms();
  const now = new Date();
  const statics = ["/", "/collections", "/projects", "/bespoke", "/materials", "/about", "/journal", "/contact", "/credits"];
  return [
    ...statics.map((p) => ({ url: absoluteUrl(p), lastModified: now, changeFrequency: "monthly" as const, priority: p === "/" ? 1 : 0.8 })),
    ...getCategories().map((c) => ({ url: absoluteUrl(`/collections/${c.slug}`), lastModified: now, priority: 0.8 })),
    ...getProducts().map((p) => ({ url: absoluteUrl(`/products/${p.slug}`), lastModified: now, priority: 0.7 })),
    ...getArticles().map((a) => ({ url: absoluteUrl(`/journal/${a.slug}`), lastModified: new Date(a.date), priority: 0.5 })),
    ...getProjects().map((p) => ({ url: absoluteUrl(`/projects/${p.slug}`), priority: 0.6 })),
  ];
}
