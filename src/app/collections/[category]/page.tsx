import type { Metadata } from "next";
import { loadCms } from "@/lib/cms-runtime";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { CategoryTiles } from "@/components/collections/CategoryTiles";
import { CategoryGallery } from "@/components/collections/CategoryGallery";
import { CategoryListing, CategoryListingFallback, type Facet } from "@/components/collections/CategoryListing";
import { categoryHref, getCategories, getCategory, getCategoryTiles, getProductsByCategory } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";
import { resolveMedia, type Asset } from "@/data/assets";
import type { Category, Product } from "@/types/catalogue";

interface Params {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  await loadCms();
  return getCategories().map((c) => ({ category: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await loadCms();
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return pageMetadata({ title: category.seo.title, description: category.seo.description, path: categoryHref(category.slug) });
}

const hasPhoto = (a: Asset | undefined) => Boolean(a && (a.status === "original" || a.status === "stock") && a.src);

/** The picture on a filter tile: a photographed product of that type when there is one, else the first product's plate. */
function optionImage(products: Product[]): Asset | undefined {
  return (products.find((p) => hasPhoto(p.gallery[0])) ?? products[0])?.gallery[0];
}

/**
 * A category: a short photo banner, then the products straight away (with visual filters),
 * a few more photographs, and the other categories one tap away.
 */
export default async function CategoryPage({ params }: Params) {
  await loadCms();
  const { category: slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const products = getProductsByCategory(category.slug);
  const path = categoryHref(category.slug);
  const facets: Facet[] = [
    {
      param: "sub",
      label: category.rangeLabel,
      options: category.subcategories.map(({ slug, name }) => ({ slug, name, image: optionImage(products.filter((p) => p.subcategory === slug)) })),
    },
    ...(category.styles?.length ? [{ param: "style" as const, label: category.stylesLabel ?? "Style", options: category.styles.map(({ slug, name }) => ({ slug, name })) }] : []),
  ];

  return (
    <>
      <CategoryBanner category={category} />

      {/* Products ------------------------------------------------------------------- */}
      <section id="catalogue" aria-labelledby="catalogue-title" className="scroll-mt-[var(--header-h)] pt-[clamp(2rem,1.5rem+2vw,3.5rem)] pb-[var(--section-y-tight)]">
        <div className="shell">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="catalogue-title" className="display-s">
              Choose a design
            </h2>
            <EnquiryButton request={{ context: "category", categoryName: category.name, path }} variant="text" label="Ask about this collection" className="min-h-11" />
          </div>
          <Suspense fallback={<CategoryListingFallback products={products} facets={facets} categoryName={category.name} />}>
            <CategoryListing products={products} facets={facets} categoryName={category.name} allImage={resolveMedia(category.hero)} path={path} />
          </Suspense>
        </div>
      </section>

      {/* More photographs ------------------------------------------------------------- */}
      {category.gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="bg-bone-2 py-[var(--section-y-tight)]">
          <div className="shell">
            <h2 id="gallery-title" className="display-s mb-6">
              Gallery
            </h2>
            <CategoryGallery images={category.gallery.map(resolveMedia)} />
          </div>
        </section>
      )}

      {/* Other products ---------------------------------------------------------------- */}
      <section aria-labelledby="other-title" className="section-tight">
        <div className="shell">
          <h2 id="other-title" className="display-s mb-6">
            Other products
          </h2>
          <CategoryTiles tiles={getCategoryTiles(category.slug)} variant="compact" />
        </div>
      </section>
    </>
  );
}

/* Banner ---------------------------------------------------------------------------------- */
function CategoryBanner({ category }: { category: Category }) {
  if (category.heroLineup?.length) return <LineupBanner category={category} doors={category.heroLineup} />;
  return (
    <section data-tone="dark" aria-labelledby="category-title" className="relative isolate h-[min(60svh,36rem)] min-h-[24rem] overflow-hidden bg-ink text-bone">
      <div className="absolute inset-0 -z-10">
        <Plate media={category.hero} fill fit="cover" sizes="100vw" priority hideLabel />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,23,22,.5),rgba(23,23,22,0)_30%,rgba(23,23,22,0)_45%,rgba(23,23,22,.75))]" />
      </div>
      <div className="shell flex h-full flex-col justify-between pb-[clamp(1.5rem,1rem+2vw,2.75rem)] pt-[calc(var(--header-h)+1rem)]">
        <Breadcrumbs items={[{ label: "Products", href: "/collections" }, { label: category.name, href: categoryHref(category.slug) }]} tone="dark" />
        <div>
          <h1 id="category-title" className="display-xl break-words">
            {category.name}
          </h1>
          <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-bone/85">{category.intro}</p>
        </div>
      </div>
    </section>
  );
}

/** Banner made from the category's own product photographs, standing side by side (doors). */
function LineupBanner({ category, doors }: { category: Category; doors: NonNullable<Category["heroLineup"]> }) {
  // Phones show the first four, tablets six, desktops all eight.
  const visibility = (i: number) => (i >= 6 ? "hidden lg:block" : i >= 4 ? "hidden md:block" : "block");
  return (
    <section
      data-tone="dark"
      aria-labelledby="category-title"
      className="relative isolate overflow-hidden bg-ink text-bone"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(176,120,64,.28),rgba(23,23,22,0)_70%)]" />
      <div className="shell pb-[clamp(2rem,1.5rem+2vw,3.5rem)] pt-[calc(var(--header-h)+1rem)]">
        <Breadcrumbs items={[{ label: "Products", href: "/collections" }, { label: category.name, href: categoryHref(category.slug) }]} tone="dark" />
        <div className="mt-[clamp(1.5rem,1rem+2vw,3rem)] grid gap-x-10 gap-y-3 md:grid-cols-[1fr_auto] md:items-end">
          <h1 id="category-title" className="display-xl break-words">
            {category.name}
          </h1>
          <p className="max-w-md text-[1rem] leading-relaxed text-bone/85">{category.intro}</p>
        </div>
        <ul className="mt-[clamp(1.75rem,1.25rem+2vw,3rem)] grid grid-cols-4 items-end gap-[clamp(0.5rem,0.3rem+0.8vw,1.25rem)] md:grid-cols-6 lg:grid-cols-8">
          {doors.map((m, i) => (
            <li key={i} className={visibility(i)}>
              <div className="shadow-[0_18px_40px_-12px_rgba(0,0,0,.7)]">
                <Plate media={m} aspect="aspect-[1/2]" sizes="(min-width: 1024px) 12vw, (min-width: 768px) 16vw, 25vw" priority={i < 4} hideLabel />
              </div>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="h-px bg-gradient-to-r from-transparent via-bone/25 to-transparent" />
      </div>
    </section>
  );
}
