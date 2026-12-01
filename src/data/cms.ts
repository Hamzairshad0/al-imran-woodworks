import snapshot from "@/data/cms-snapshot.json";
import { slot, type Asset } from "@/data/assets";
import { categories as staticCategories } from "@/data/categories";
import { DEFAULT_FINISHES, DOOR_SIZES, FURNITURE_SIZES, TBC } from "@/data/products";
import type { Category, CategorySlug, JournalArticle, Product, Project } from "@/types/catalogue";

/**
 * WORDPRESS CONTENT (headless CMS)
 *
 * `scripts/cms-pull.mjs` writes src/data/cms-snapshot.json from WordPress
 * (GET {WORDPRESS_API_URL}/wp-json/aiw/v1/content) before every `next dev` / `next build`.
 * Without WORDPRESS_API_URL the snapshot is `{}` and the site uses its static data unchanged.
 * Business details live in src/data/cms-business.ts.
 *
 * WordPress shapes follow src/types/catalogue.ts. Everything here is defensive: a record WordPress
 * cannot describe completely is filled from defaults, or dropped if its collection is unknown.
 */

type CmsCategory = Partial<Pick<Category, "name" | "navLabel" | "intro" | "gallery">> & {
  slug: string;
  hero?: Asset;
  seo?: Partial<Category["seo"]>;
};

export interface CmsSnapshot {
  categories?: CmsCategory[];
  products?: Partial<Product>[];
  articles?: Partial<JournalArticle>[];
  /** Site pages: page slug → field → value (text, list or photo). See src/data/pages.ts. */
  pages?: Record<string, Record<string, unknown>>;
  projects?: Partial<Project>[];
  /** WordPress media URL → local copy in public/cms-media (written by scripts/cms-pull.mjs). */
  media?: Record<string, string>;
}

/**
 * The current content. It starts as the build-time snapshot; in production `loadCms()`
 * (src/lib/cms-runtime.ts) replaces it with WordPress's live feed, cached until WordPress
 * calls /api/revalidate — so edits go live in seconds without a rebuild.
 */
let cms = snapshot as unknown as CmsSnapshot;
let version = 0;
const buildMedia = cms.media ?? {};

/** Photos already copied into the site at build time are served locally; new uploads load from WordPress. */
function localiseMedia(node: unknown): void {
  if (Array.isArray(node)) node.forEach(localiseMedia);
  else if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (typeof o.src === "string" && buildMedia[o.src]) o.src = buildMedia[o.src];
    Object.values(o).forEach(localiseMedia);
  }
}

export function setCmsContent(data: CmsSnapshot): void {
  localiseMedia(data);
  cms = data;
  version++;
}

/** Changes whenever the content is replaced, so derived data can be memoised. */
export const cmsVersion = () => version;

export const cmsPages = () => cms.pages ?? {};

const known = new Map(staticCategories.map((c) => [c.slug as string, c]));

/** Static categories with WordPress-edited text and photos laid over them. Facets stay in code. */
export function withCmsCategories(list: Category[]): Category[] {
  const edits = new Map((cms.categories ?? []).map((c) => [c.slug, c]));
  return list.map((c) => {
    const e = edits.get(c.slug);
    if (!e) return c;
    return {
      ...c,
      name: e.name || c.name,
      navLabel: e.navLabel || c.navLabel,
      intro: e.intro || c.intro,
      hero: e.hero ?? c.hero,
      // A WordPress hero replaces the art-directed crops and lineup made for the code's hero.
      ...(e.hero ? { heroPortrait: undefined, heroSecond: undefined, heroLineup: undefined } : {}),
      gallery: e.gallery?.length ? e.gallery : c.gallery,
      seo: { title: e.seo?.title || c.seo.title, description: e.seo?.description || c.seo.description },
    };
  });
}

function toProduct(p: Partial<Product>): Product | null {
  const category = p.category && known.get(p.category);
  if (!p.slug || !p.name || !category) return null;
  const isDoor = category.slug === "doors";
  return {
    id: p.id ?? `aiw-${p.slug}`,
    slug: p.slug,
    name: p.name,
    modelNumber: p.modelNumber ?? null,
    kind: p.kind === "model" ? "model" : "commission",
    category: category.slug as CategorySlug,
    subcategory: p.subcategory ?? null,
    styles: p.styles ?? [],
    shortDescription: p.shortDescription ?? "",
    description: p.description ?? [],
    gallery: p.gallery?.length ? p.gallery : [slot("walnut-panel", p.drawing ?? category.drawing, p.name, "Product photograph pending.")],
    material: p.material ?? null,
    finish: p.finish ?? null,
    dimensions: p.dimensions ?? TBC,
    features: p.features ?? [],
    variations: p.variations ?? [],
    customisation: p.customisation ?? [],
    leadTime: p.leadTime ?? null,
    warranty: p.warranty ?? null,
    featured: p.featured ?? false,
    publication: "published",
    // A product created in WordPress was entered by the business itself.
    verification: p.verification ?? "business-confirmed",
    related: p.related ?? [],
    seo: { title: p.seo?.title || p.name, description: p.seo?.description || p.shortDescription || "" },
    enquiry: p.enquiry ?? { finishes: DEFAULT_FINISHES, sizes: isDoor ? DOOR_SIZES : FURNITURE_SIZES, askQuantity: isDoor },
    claimsPendingApproval: p.claimsPendingApproval,
    drawing: p.drawing ?? category.drawing,
  };
}

/** WordPress products when WordPress has any; otherwise the static catalogue. */
export function withCmsProducts(list: Product[]): Product[] {
  const fromCms = (cms.products ?? []).map(toProduct).filter((p): p is Product => p !== null);
  return fromCms.length ? fromCms : list;
}

function wordCount(sections: JournalArticle["sections"]): number {
  return sections.flatMap((s) => [s.heading ?? "", ...s.paragraphs, ...(s.list ?? [])]).join(" ").split(/\s+/).filter(Boolean).length;
}

function toArticle(a: Partial<JournalArticle>): JournalArticle | null {
  if (!a.slug || !a.title || !a.date) return null;
  const sections = a.sections ?? [];
  return {
    slug: a.slug,
    title: a.title,
    dek: a.dek ?? "",
    category: a.category ?? "Journal",
    readingMinutes: Math.max(1, Math.round(wordCount(sections) / 220)),
    cover: a.cover ?? { status: "placeholder", surface: "walnut-panel", alt: a.title, brief: "Article cover photograph pending." },
    date: a.date,
    sections,
    related: a.related ?? [],
    publication: "published",
  };
}

/** WordPress journal posts when WordPress has any; otherwise the static articles. */
export function withCmsArticles(list: JournalArticle[]): JournalArticle[] {
  const fromCms = (cms.articles ?? []).map(toArticle).filter((a): a is JournalArticle => a !== null);
  return fromCms.length ? fromCms : list;
}

function toProject(p: Partial<Project>): Project | null {
  if (!p.slug || !p.title || !p.cover) return null; // a project is only shown with a real cover photo
  return {
    slug: p.slug,
    title: p.title,
    type: p.type ?? "",
    city: p.city ?? null,
    materials: p.materials ?? [],
    summary: p.summary ?? "",
    body: p.body ?? [],
    cover: p.cover,
    gallery: p.gallery ?? [],
    categories: (p.categories ?? []).filter((c) => known.has(c)),
    related: p.related ?? [],
    status: "documented",
    publication: "published",
  };
}

/** Completed projects published in WordPress (Projects), in WordPress order. None until the business adds them. */
export function cmsProjects(): Project[] {
  return (cms.projects ?? []).map(toProject).filter((p): p is Project => p !== null);
}
