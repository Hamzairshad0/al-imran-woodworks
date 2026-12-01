import type { Metadata } from "next";
import { loadCms } from "@/lib/cms-runtime";
import { pageContent, titleLines } from "@/data/pages";
import { HomeHero } from "@/components/home/HomeHero";
import { AboutSection, ContactSection, FeaturedSection, ProductsSection, type FeaturedItem } from "@/components/home/HomeSections";
import { getCategory, getCategoryTiles, getFeaturedProducts, getProductAttributes } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";
import { resolveMedia } from "@/data/assets";
import type { Product } from "@/types/catalogue";
import { seoDefaults } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: seoDefaults.defaultTitle,
  absoluteTitle: true,
  description: seoDefaults.description,
  path: "/",
});

const FEATURED_COUNT = 6;

/** Leads with a photograph other than the category's own (already shown in "Our Products"), when the product has one. */
function withFreshPhoto(product: Product, heroSrc: string | undefined): Product {
  const i = product.gallery.findIndex((a) => a.src && a.src !== heroSrc);
  if (i <= 0 || product.gallery[0]?.src !== heroSrc) return product;
  return { ...product, gallery: [product.gallery[i]!, ...product.gallery.filter((_, j) => j !== i)] };
}

/** Featured designs with a real photograph, at most one per category, so the row shows range. */
function featured(): FeaturedItem[] {
  const seen = new Set<string>();
  return getFeaturedProducts()
    .filter((p) => {
      const photo = p.gallery[0];
      if (!photo || !(photo.status === "original" || photo.status === "stock") || seen.has(p.category)) return false;
      seen.add(p.category);
      return true;
    })
    .slice(0, FEATURED_COUNT)
    .flatMap((product) => {
      const category = getCategory(product.category);
      return category ? [{ product: withFreshPhoto(product, resolveMedia(category.hero).src), categoryName: category.name, attributes: getProductAttributes(product, category).map(({ label, value }) => ({ label, value })) }] : [];
    });
}

/** Five sections: Hero · Our Products · Featured Work · About Us · Contact. */
export default async function HomePage() {
  await loadCms();
  const home = pageContent("home"); // wording and photos editable in WordPress → Site pages → Home
  return (
    <>
      <HomeHero landscape={home.heroPhoto} portrait={home.heroPhotoMobile} eyebrow={home.heroEyebrow} title={titleLines(home.heroTitle)} />
      <ProductsSection tiles={getCategoryTiles()} title={home.productsTitle} line={home.productsLine} />
      <FeaturedSection items={featured()} title={home.featuredTitle} />
      <AboutSection media={home.aboutPhoto} title={home.aboutTitle} text={home.aboutText} />
      <ContactSection media={home.contactPhoto} title={titleLines(home.contactTitle)} text={home.contactText} />
    </>
  );
}
