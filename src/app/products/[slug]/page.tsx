import type { Metadata } from "next";
import { loadCms } from "@/lib/cms-runtime";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import type { EnquiryRequest } from "@/components/enquiry/EnquiryProvider";
import { ProductCard } from "@/components/products/ProductCard";
import { ProductGallery } from "@/components/products/ProductGallery";
import { StickyEnquiryBar } from "@/components/products/StickyEnquiryBar";
import { categoryHref, getCategory, getProduct, getProductAttributes, getProducts, getRelatedProducts, productHref, productTitle } from "@/lib/catalogue";
import { productEnquiry } from "@/lib/enquiry";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { business } from "@/config/site";
import { resolveMedia } from "@/data/assets";
import type { DimensionStatus, Product } from "@/types/catalogue";

interface Params {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  await loadCms();
  return getProducts().map((p) => ({ slug: p.slug }));
}

// Products added in WordPress after the build render on first visit (unknown slugs still 404).
export const dynamicParams = true;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await loadCms();
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return pageMetadata({ title: product.seo.title, description: product.seo.description, path: productHref(product.slug) });
}

const CONFIRMED_LATER = "Confirmed at consultation";

const DIMENSIONS: Record<DimensionStatus, string> = {
  "made-to-measure": "Made to measure",
  "standard-sizes": "Standard sizes",
  "to-be-confirmed": CONFIRMED_LATER,
};

function productSchema(product: Product, categoryName: string) {
  const images = product.gallery
    .map(resolveMedia)
    .filter((a) => (a.status === "original" || a.status === "stock") && a.src)
    .map((a) => absoluteUrl(a.src!));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productTitle(product),
    description: [product.shortDescription, ...product.description].join(" "),
    ...(product.modelNumber ? { sku: product.modelNumber, mpn: product.modelNumber } : {}),
    brand: { "@type": "Brand", name: business.name },
    category: categoryName,
    url: absoluteUrl(productHref(product.slug)),
    ...(images.length ? { image: images } : {}),
  };
}

function List({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="index text-oxblood">({title})</h3>
      <ul className="mt-3 border-t border-ink/15">
        {items.map((item) => (
          <li key={item} className="border-b border-ink/15 py-2.5 text-[0.9375rem]">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function ProductPage({ params }: Params) {
  await loadCms();
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const category = getCategory(product.category);
  if (!category) notFound();

  const related = getRelatedProducts(product, 3);
  const title = productTitle(product);
  const path = productHref(product.slug);
  const isModel = Boolean(product.modelNumber);
  const attributes = getProductAttributes(product, category);

  const request: EnquiryRequest = productEnquiry(product, category.name, attributes.map(({ label, value }) => ({ label, value })));

  const specs: { term: string; value: string; href?: string; pending?: boolean }[] = [
    { term: "Category", value: category.name, href: categoryHref(category.slug) },
    ...attributes.map((a) => ({ term: a.label, value: a.value, href: a.href })),
    ...(isModel ? [{ term: "Model", value: product.modelNumber! }] : []),
    { term: "Material", value: product.material ?? CONFIRMED_LATER, pending: !product.material },
    { term: "Size", value: DIMENSIONS[product.dimensions.status], pending: product.dimensions.status === "to-be-confirmed" },
  ];
  if (product.leadTime) specs.push({ term: "Lead time", value: product.leadTime });
  if (product.warranty) specs.push({ term: "Warranty", value: product.warranty });

  return (
    <>
      {/* Showroom ---------------------------------------------------------------- */}
      <section aria-labelledby="product-title" className="pb-[var(--section-y-tight)] pt-[calc(var(--header-h)+1rem)]">
        <div className="shell">
          <Breadcrumbs
            items={[
              { label: "Products", href: "/collections" },
              { label: category.name, href: categoryHref(category.slug) },
              { label: title, href: path },
            ]}
          />
          <div className="grid-editorial mt-6 gap-y-10">
            <div className="col-span-4 md:col-span-7">
              <ProductGallery images={product.gallery} title={title} />
            </div>

            <div className="col-span-4 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
              <div className="md:sticky md:top-[calc(var(--header-h)+1rem)]">
                <p className="eyebrow text-oxblood">{category.name}</p>
                <h1 id="product-title" className="mt-4">
                  {isModel ? (
                    <>
                      <span className="title block text-graphite">{product.name}</span>
                      <span className="mt-2 block font-mono text-[clamp(3rem,1.5rem+5vw,5.5rem)] font-medium leading-none tracking-[-0.06em]">{product.modelNumber}</span>
                    </>
                  ) : (
                    <span className="display-m block uppercase">{product.name}</span>
                  )}
                </h1>

                <p className="mt-5 text-[1.0625rem] leading-relaxed">{product.shortDescription}</p>

                <div id="primary-enquiry" className="mt-7 flex flex-col gap-2">
                  <EnquiryButton request={request} className="w-full" />
                  <p className="meta text-graphite">The message names this {isModel ? "model" : "design"}. Nothing is sent until you choose.</p>
                </div>

                <dl className="mt-8 border-t border-ink/15">
                  {specs.map((d) => (
                    <div key={d.term} className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-b border-ink/15 py-3">
                      <dt className="index pt-[0.2rem] uppercase text-graphite">{d.term}</dt>
                      <dd className="text-[0.9375rem]">
                        {d.href ? (
                          <Link href={d.href} className="link-reveal">
                            {d.value}
                          </Link>
                        ) : (
                          <span className={d.pending ? "text-graphite" : undefined}>{d.value}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Details --------------------------------------------------------------------- */}
      <section aria-labelledby="details-title" className="bg-bone-2 py-[var(--section-y-tight)]">
        <div className="shell grid-editorial gap-y-10">
          <div className="col-span-4 md:col-span-5">
            <h2 id="details-title" className="display-s">
              {isModel ? `About ${product.modelNumber}` : "About this design"}
            </h2>
            <div className="mt-5 space-y-4 text-[1rem] leading-relaxed text-ink/85">
              {product.description.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
          <div className="col-span-4 grid gap-10 sm:grid-cols-2 md:col-span-6 md:col-start-7">
            <List title="Features" items={product.features} />
            <List title="Made to your brief" items={product.customisation} />
          </div>
        </div>
      </section>

      {/* Related designs -------------------------------------------------------------- */}
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section-tight">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="related-title" className="display-s">
                Related designs
              </h2>
              <Link href={categoryHref(category.slug)} className="eyebrow group inline-flex min-h-11 items-center gap-2">
                <span className="link-reveal">All {category.name.toLowerCase()}</span>
                <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.25} aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-x-[clamp(0.75rem,0.4rem+1.4vw,1.5rem)] gap-y-10 xs:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => {
                const c = getCategory(p.category);
                if (!c) return null;
                return (
                  <li key={p.slug} className={i === 2 ? "xs:max-lg:hidden" : undefined}>
                    <ProductCard product={p} categoryName={c.name} attributes={getProductAttributes(p, c).map(({ label, value }) => ({ label, value }))} />
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section data-tone="dark" data-sticky-hide aria-labelledby="product-cta" className="on-dark bg-oxblood py-[var(--section-y-tight)] text-bone">
        <div className="shell flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="product-cta" className="display-l max-w-3xl">
            {isModel ? `Ask about ${product.modelNumber}.` : "Made to your room."}
          </h2>
          <EnquiryButton request={request} variant="light" label="Enquire on WhatsApp" />
        </div>
      </section>

      <StickyEnquiryBar anchorId="primary-enquiry" title={title} modelNumber={product.modelNumber} request={request} />
      <JsonLd data={productSchema(product, category.name)} />
    </>
  );
}
