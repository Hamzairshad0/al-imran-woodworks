import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { ArrowRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { articleHref, formatDate, getArticles } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Journal",
  description:
    "Practical notes on choosing doors, briefing a bespoke kitchen, measuring openings, caring for wood in heat and humidity, and understanding surface finishes.",
  path: "/journal",
});

export default async function JournalPage() {
  await loadCms();
  const [lead, ...rest] = getArticles();

  return (
    <>
      {/* 1 — Masthead */}
      <section aria-labelledby="journal-title" className="shell pb-12 pt-[calc(var(--header-h)+2rem)] md:pb-16">
        <Breadcrumbs items={[{ label: "Journal", href: "/journal" }]} />
        <div className="grid-editorial mt-16 gap-y-8 md:mt-24">
          <div className="col-span-4 md:col-span-8">
            <p className="eyebrow fade-in flex items-center gap-3 text-walnut" style={{ ["--d" as string]: "0.1s" }}>
              <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
              Journal
            </p>
            <h1 id="journal-title" className="display-xl mt-6">
              <span className="rise-line" style={{ ["--i" as string]: 0 }}>
                <span>Notes from</span>
              </span>
              <span className="rise-line" style={{ ["--i" as string]: 1 }}>
                <span className="italic text-walnut">the bench.</span>
              </span>
            </h1>
          </div>
          <p className="lead fade-in col-span-4 self-end text-stone-ink md:col-span-4 md:col-start-9" style={{ ["--d" as string]: "0.6s" }}>
            Plain, practical writing on doors, kitchens, materials and care — for anyone planning woodwork for their home.
          </p>
        </div>
      </section>

      {/* 2 — Lead article */}
      {lead && (
        <section aria-label="Featured article" className="shell pb-[var(--section-y-tight)]">
          <article className="border-t border-charcoal/15 pt-10 md:pt-14">
            <Link href={articleHref(lead.slug)} className="group grid-editorial gap-y-8">
              <div className="col-span-4 md:col-span-7">
                <Plate media={lead.cover} aspect="aspect-[3/2]" sizes="(min-width: 768px) 56vw, 100vw" priority zoom />
              </div>
              <div className="col-span-4 flex flex-col md:col-span-4 md:col-start-9">
                <p className="eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-walnut">
                  <span>Featured</span>
                  <span aria-hidden="true" className="inline-block h-px w-6 bg-current opacity-50" />
                  <span>{lead.category}</span>
                </p>
                <h2 className="display-m mt-6">
                  <span className="link-reveal">{lead.title}</span>
                </h2>
                <p className="mt-6 text-stone-ink">{lead.dek}</p>
                <p className="meta mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-8 text-stone-ink">
                  <span>{lead.readingMinutes} min read</span>
                  <time dateTime={lead.date}>{formatDate(lead.date)}</time>
                </p>
                <span className="eyebrow mt-4 inline-flex min-h-11 items-center gap-2">
                  Read the article
                  <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.25} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </article>
        </section>
      )}

      {/* 3 — Index */}
      {rest.length > 0 && (
        <section aria-labelledby="index-title" className="section-tight bg-gallery">
          <div className="shell">
            <div className="grid-editorial gap-y-6">
              <div className="col-span-4 md:col-span-6">
                <SectionLabel index="01" className="text-walnut">
                  All articles
                </SectionLabel>
                <h2 id="index-title" className="display-s mt-6">
                  Further reading
                </h2>
              </div>
            </div>
            <ol className="mt-12 border-t border-charcoal/15 md:mt-16">
              {rest.map((a, i) => (
                <li key={a.slug} className="border-b border-charcoal/15" data-reveal="up" data-reveal-delay={String(i * 0.05)}>
                  <Link href={articleHref(a.slug)} className="group grid-editorial items-start gap-y-4 py-8 md:py-10">
                    <span className="numeral col-span-1 text-[1.25rem] text-walnut md:col-span-1">{String(i + 2).padStart(2, "0")}</span>
                    <div className="col-span-3 md:col-span-6 md:col-start-2">
                      <p className="eyebrow text-walnut">{a.category}</p>
                      <h3 className="title mt-3 md:text-[2rem] md:leading-[1.12]">
                        <span className="link-reveal">{a.title}</span>
                      </h3>
                      <p className="mt-4 max-w-xl text-[0.9375rem] text-stone-ink">{a.dek}</p>
                      <p className="meta mt-4 flex flex-wrap gap-x-4 text-stone-ink">
                        <span>{a.readingMinutes} min read</span>
                        <time dateTime={a.date}>{formatDate(a.date)}</time>
                      </p>
                    </div>
                    <div className="col-span-3 col-start-2 md:col-span-3 md:col-start-10">
                      <Plate media={a.cover} aspect="aspect-[4/3]" sizes="(min-width: 768px) 22vw, 70vw" zoom hideLabel />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* 4 — Soft close */}
      <section aria-labelledby="journal-close" className="section shell">
        <div className="grid-editorial gap-y-8">
          <div className="col-span-4 md:col-span-6 md:col-start-2">
            <h2 id="journal-close" className="display-m" data-reveal="up">
              Have a question <em className="text-walnut">we have not answered?</em>
            </h2>
          </div>
          <div className="col-span-4 self-end md:col-span-4 md:col-start-9" data-reveal="up">
            <p className="text-stone-ink">If you are weighing up a door, a kitchen or a finish, send us a message. We are happy to talk it through.</p>
            <Link href="/contact" className="btn btn-outline mt-8">
              Contact the studio
              <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
