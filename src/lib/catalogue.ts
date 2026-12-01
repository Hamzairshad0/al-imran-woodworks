import { categories as staticCategories } from "@/data/categories";
import { products as staticProducts } from "@/data/products";
import { cmsVersion, withCmsCategories, withCmsProducts } from "@/data/cms";
import { servicesNav } from "@/config/navigation";
import type { Category, CategorySlug, Product, Subcategory } from "@/types/catalogue";

/**
 * Catalogue queries. Pages must read catalogue data through these helpers so that
 * draft / unverified records can never leak into rendered pages, links or the sitemap.
 */

// WordPress content (when configured) laid over the static catalogue, recomputed when it changes. See src/data/cms.ts.
let memo: { version: number; categories: Category[]; products: Product[] } | null = null;
function source() {
  if (!memo || memo.version !== cmsVersion()) {
    memo = { version: cmsVersion(), categories: withCmsCategories(staticCategories), products: withCmsProducts(staticProducts) };
  }
  return memo;
}

const isPublished = <T extends { publication: string }>(x: T) => x.publication === "published";

export function getCategories(): Category[] {
  return source()
    .categories.filter(isPublished)
    .map((c) => ({ ...c, subcategories: c.subcategories.filter(isPublished), styles: c.styles?.filter(isPublished) }));
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

/**
 * A product is listed when its category is published and every facet it carries is published.
 * Unpublished facets are stripped rather than leaked; a product left with no facet at all is hidden.
 */
export function getProducts(): Product[] {
  const cats = new Map(getCategories().map((c) => [c.slug, c]));
  return source().products.flatMap((p) => {
    const c = cats.get(p.category);
    if (!c || !isPublished(p)) return [];
    if (p.subcategory !== null && !c.subcategories.some((s) => s.slug === p.subcategory)) return [];
    const styles = p.styles.filter((s) => c.styles?.some((x) => x.slug === s));
    if (p.subcategory === null && styles.length === 0) return [];
    return [{ ...p, styles }];
  });
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function getProductsByCategory(slug: CategorySlug): Product[] {
  return getProducts().filter((p) => p.category === slug);
}

export function getFeaturedProducts(): Product[] {
  return getProducts().filter((p) => p.featured);
}

export function getModelProducts(): Product[] {
  return getProducts().filter((p) => p.kind === "model");
}

export function getSubcategory(category: Category, slug: string | null): Subcategory | undefined {
  return slug === null ? undefined : category.subcategories.find((s) => s.slug === slug);
}

export function getStyles(category: Category, slugs: string[]): Subcategory[] {
  return (category.styles ?? []).filter((s) => slugs.includes(s.slug));
}

/** Explicit related products first, then same subcategory, then same category. Max `limit`. */
export function getRelatedProducts(product: Product, limit = 3): Product[] {
  const all = getProducts().filter((p) => p.slug !== product.slug);
  const picked: Product[] = [];
  const add = (p: Product | undefined) => {
    if (p && !picked.some((x) => x.slug === p.slug) && picked.length < limit) picked.push(p);
  };
  product.related.forEach((slug) => add(all.find((p) => p.slug === slug)));
  all.filter((p) => p.category === product.category && p.subcategory !== null && p.subcategory === product.subcategory).forEach(add);
  all.filter((p) => p.category === product.category && p.styles.some((s) => product.styles.includes(s))).forEach(add);
  all.filter((p) => p.category === product.category).forEach(add);
  return picked;
}

/** Display title, e.g. "Fiber Door DM-721" for model products. */
export function productTitle(p: Pick<Product, "name" | "modelNumber">): string {
  return p.modelNumber ? `${p.name} ${p.modelNumber}` : p.name;
}

export function categoryHref(slug: string) {
  return `/collections/${slug}`;
}

export function productHref(slug: string) {
  return `/products/${slug}`;
}

/** Facets a product carries, as label/value pairs, e.g. Type: MDF · Style: Carved, Traditional. */
export function getProductAttributes(product: Product, category: Category): { label: string; value: string; href: string }[] {
  const sub = getSubcategory(category, product.subcategory);
  const styles = getStyles(category, product.styles);
  return [
    ...(sub ? [{ label: category.rangeLabel, value: sub.name, href: `${categoryHref(category.slug)}?sub=${sub.slug}#catalogue` }] : []),
    ...(styles.length
      ? [{ label: category.stylesLabel ?? "Style", value: styles.map((s) => s.name).join(", "), href: `${categoryHref(category.slug)}?style=${styles[0]!.slug}#catalogue` }]
      : []),
  ];
}

/** The categories as photo tiles, in the order the business lists them (matches the Products menu). */
export function getCategoryTiles(exclude?: string) {
  const all = getCategories();
  return servicesNav.flatMap(({ slug }) => {
    const c = all.find((x) => x.slug === slug);
    return c && c.slug !== exclude ? [{ slug: c.slug, name: c.name, href: categoryHref(c.slug), media: c.hero }] : [];
  });
}
