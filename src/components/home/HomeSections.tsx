import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { CategoryTiles, type CategoryTile } from "@/components/collections/CategoryTiles";
import { ProductCard } from "@/components/products/ProductCard";
import type { MediaRef } from "@/data/assets";
import type { Product } from "@/types/catalogue";
import { business } from "@/config/site";
import { cn } from "@/lib/cn";

/** Small uppercase link with a drawing underline and an arrow. */
function SectionLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("eyebrow group inline-flex min-h-11 items-center gap-2", className)}>
      <span className="link-reveal py-1">{children}</span>
      <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.25} aria-hidden="true" />
    </Link>
  );
}

function SectionHead({ id, title, line, link }: { id: string; title: string; line?: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-[clamp(1.75rem,1.2rem+2vw,3rem)] flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div>
        <h2 id={id} className="display-l" data-reveal="up">
          {title}
        </h2>
        {line && <p className="mt-3 max-w-md text-[1rem] leading-relaxed text-graphite">{line}</p>}
      </div>
      {link && <SectionLink href={link.href}>{link.label}</SectionLink>}
    </div>
  );
}

/* 02 — OUR PRODUCTS ------------------------------------------------------------------------- */
export function ProductsSection({ tiles, title, line }: { tiles: CategoryTile[]; title: string; line: string }) {
  return (
    <section aria-labelledby="products-title" className="section-tight">
      <div className="shell">
        <SectionHead id="products-title" title={title} line={line} />
        <CategoryTiles tiles={tiles} />
      </div>
    </section>
  );
}

/* 03 — FEATURED WORK ------------------------------------------------------------------------ */
export interface FeaturedItem {
  product: Product;
  categoryName: string;
  attributes: { label: string; value: string }[];
}

export function FeaturedSection({ items, title }: { items: FeaturedItem[]; title: string }) {
  return (
    <section aria-labelledby="featured-title" className="bg-bone-2 py-[var(--section-y-tight)]">
      <div className="shell">
        <SectionHead id="featured-title" title={title} link={{ href: "/collections", label: "All products" }} />
        {/* Phones: a swipeable row with the next card peeking in. Tablets and up: a grid. */}
        <ul className="rail -mx-[var(--gutter)] flex snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--gutter)] pb-2 [scroll-padding-inline:var(--gutter)] md:mx-0 md:grid md:grid-cols-3 md:gap-x-[clamp(0.75rem,0.4rem+1.4vw,1.5rem)] md:gap-y-12 md:overflow-visible md:px-0 md:pb-0">
          {items.map(({ product, categoryName, attributes }) => (
            <li key={product.slug} className="w-[78vw] max-w-[22rem] shrink-0 snap-start md:w-auto md:max-w-none">
              <ProductCard product={product} categoryName={categoryName} attributes={attributes} aspect="aspect-[4/5]" sizes="(min-width: 768px) 32vw, 78vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 04 — ABOUT US ------------------------------------------------------------------------------ */
export function AboutSection({ media, title, text }: { media: MediaRef; title: string; text: string }) {
  return (
    <section aria-labelledby="about-title" className="section-tight">
      <div className="shell grid-editorial items-center gap-y-8">
        <div className="col-span-4 md:col-span-7">
          <Plate media={media} aspect="aspect-[4/3] md:aspect-[5/4]" sizes="(min-width: 768px) 58vw, 100vw" />
        </div>
        <div className="col-span-4 md:col-span-4 md:col-start-9">
          <h2 id="about-title" className="display-m" data-reveal="up">
            {title}
          </h2>
          <p className="mt-5 text-[1.0625rem] leading-relaxed">{text}</p>
          <dl className="mt-6 border-t border-ink/15">
            {business.ceo && (
              <div className="grid grid-cols-[6.5rem_1fr] border-b border-ink/15 py-3">
                <dt className="index pt-1 text-graphite">(CEO)</dt>
                <dd className="title">{business.ceo}</dd>
              </div>
            )}
            {business.location.city && (
              <div className="grid grid-cols-[6.5rem_1fr] border-b border-ink/15 py-3">
                <dt className="index pt-1 text-graphite">(Workshop)</dt>
                <dd className="title">
                  {business.location.city}, {business.location.country}
                </dd>
              </div>
            )}
          </dl>
          <SectionLink href="/about" className="mt-6">
            More about us
          </SectionLink>
        </div>
      </div>
    </section>
  );
}

/* 05 — CONTACT ------------------------------------------------------------------------------- */
export function ContactSection({ media, title, text }: { media: MediaRef; title: string[]; text: string }) {
  return (
    <section data-tone="dark" aria-labelledby="contact-title" className="relative isolate overflow-hidden bg-ink text-bone">
      <div className="absolute inset-0 -z-10">
        <Plate media={media} fill sizes="100vw" hideLabel />
        <div aria-hidden="true" className="absolute inset-0 bg-ink/60" />
      </div>
      <div className="shell flex min-h-[min(80svh,46rem)] flex-col justify-end py-[clamp(2.5rem,1.5rem+3vw,4.5rem)]">
        <h2 id="contact-title" className="display-xl" data-reveal="up">
          {title.map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-bone/85">{text}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
          <EnquiryButton request={{ context: "general", path: "/" }} label="Enquire on WhatsApp" variant="solid" />
          <Link href="/contact" className="eyebrow group inline-flex min-h-11 items-center gap-2">
            <span className="link-line py-1">Contact details</span>
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={1.25} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
