import type { Metadata } from "next";
import { loadCms } from "@/lib/cms-runtime";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryTiles } from "@/components/collections/CategoryTiles";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { getCategoryTiles } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Products — Wardrobes, Kitchens, Beds, Sofas, Doors & More",
  description:
    "Al-Imran Wood Works products: wardrobes, kitchen cabinets, beds, sofas, dewan, study tables, tables, doors and LCD cabinets. All made to order in Lahore.",
  path: "/collections",
});

export default async function ProductsPage() {
  await loadCms();
  return (
    <>
      <section aria-labelledby="products-title" className="pt-[calc(var(--header-h)+1rem)]">
        <div className="shell">
          <Breadcrumbs items={[{ label: "Products", href: "/collections" }]} />
          <div className="mt-[clamp(1.5rem,1rem+3vw,3.5rem)] flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div>
              <h1 id="products-title" className="display-xl">
                <span className="rise-line">
                  <span>Our Products</span>
                </span>
              </h1>
              <p className="mt-3 max-w-md text-[1rem] leading-relaxed text-graphite">Choose a category to see the designs. Everything is made to order.</p>
            </div>
            <EnquiryButton request={{ context: "general", path: "/collections" }} variant="outline" label="Enquire on WhatsApp" />
          </div>
        </div>
      </section>

      <section aria-label="All products" className="pb-[var(--section-y-tight)] pt-[clamp(2rem,1.5rem+2vw,3.5rem)]">
        <div className="shell">
          <CategoryTiles tiles={getCategoryTiles()} headingLevel="h2" priorityCount={3} />
        </div>
      </section>
    </>
  );
}
