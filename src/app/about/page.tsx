import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { pageContent, titleLines } from "@/data/pages";
import { Plate } from "@/components/ui/Plate";
import { Rail } from "@/components/ui/Rail";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { business } from "@/config/site";
import { categoryHref, getCategories } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description: "Al-Imran Wood Works, Lahore — doors, kitchen cabinets, wardrobes, beds, sofas, dewan, study tables, tables and LCD cabinets, made to order.",
  path: "/about",
});

/**
 * About: facts only. Company history, founding year and team are not yet supplied by the
 * business (docs/BUSINESS-DETAILS.md), so none are written here.
 */
export default async function AboutPage() {
  await loadCms();
  const categories = getCategories();
  const place = [business.location.city, business.location.country].filter(Boolean).join(", ");
  const about = pageContent("about"); // editable in WordPress → Site pages → About

  return (
    <>
      <section data-tone="dark" aria-labelledby="about-title" className="relative isolate h-[88svh] min-h-[32rem] overflow-hidden bg-ink text-bone">
        <div className="absolute inset-0 -z-10">
          <Plate media={about.photo} fill sizes="100vw" priority />
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,23,22,.5),rgba(23,23,22,0)_30%,rgba(23,23,22,0)_50%,rgba(23,23,22,.7))]" />
        </div>
        <div className="shell flex h-full flex-col justify-between pb-[clamp(1.5rem,1rem+2vw,3rem)] pt-[calc(var(--header-h)+1rem)]">
          <Breadcrumbs items={[{ label: "About", href: "/about" }]} tone="dark" />
          <h1 id="about-title" className="display-hero">
            {titleLines(about.title).map((line, i) => (
              <span key={i} className="rise-line" style={{ ["--i" as string]: i }}>
                <span>{line}</span>
              </span>
            ))}
          </h1>
        </div>
      </section>

      <section aria-label="Al-Imran Wood Works" className="section-tight">
        <div className="shell grid-editorial gap-y-10">
          <div className="col-span-4 md:col-span-6">
            <h2 className="display-m">{business.name}</h2>
            {about.story.map((p, i) => (
              <p key={i} className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed">
                {p}
              </p>
            ))}
          </div>
          <dl className="col-span-4 border-t border-ink/15 md:col-span-5 md:col-start-8">
            {business.ceo && (
              <div className="grid grid-cols-[7rem_1fr] border-b border-ink/15 py-4">
                <dt className="index pt-1 text-graphite">(CEO)</dt>
                <dd className="title">{business.ceo}</dd>
              </div>
            )}
            {place && (
              <div className="grid grid-cols-[7rem_1fr] border-b border-ink/15 py-4">
                <dt className="index pt-1 text-graphite">(Workshop)</dt>
                <dd className="title">{place}</dd>
              </div>
            )}
            <div className="grid grid-cols-[7rem_1fr] border-b border-ink/15 py-4">
              <dt className="index pt-1 text-graphite">(Made to order)</dt>
              <dd className="title">{business.serviceCategories.join(", ")}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section aria-labelledby="what-title" className="bg-bone-2 py-[var(--section-y-tight)]">
        <div className="shell">
          <Rail
            label="Products"
            heading={
              <h2 id="what-title" className="display-s">
                What we make
              </h2>
            }
          >
            {categories.map((c) => (
              <div key={c.slug} data-rail-item className="w-[58vw] max-w-[17rem] shrink-0 snap-start">
                <Link href={categoryHref(c.slug)} className="group block">
                  <Plate media={c.hero} aspect="aspect-[3/4]" sizes="(min-width: 768px) 17rem, 58vw" zoom hideLabel />
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <h3 className="text-[0.9375rem] font-medium uppercase">{c.name}</h3>
                    <span className="index text-graphite">({c.index})</span>
                  </div>
                </Link>
              </div>
            ))}
          </Rail>
        </div>
      </section>

      <section aria-labelledby="about-cta" className="section-tight">
        <div className="shell flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="about-cta" className="display-l max-w-3xl">
            {about.ctaTitle}
          </h2>
          <EnquiryButton request={{ context: "general", path: "/about" }} label="Enquire on WhatsApp" />
        </div>
      </section>
    </>
  );
}
