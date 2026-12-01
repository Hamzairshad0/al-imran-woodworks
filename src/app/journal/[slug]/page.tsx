import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { JsonLd } from "@/components/ui/JsonLd";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { articleHref, formatDate, getArticle, getArticles, getRelatedArticles } from "@/lib/content";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { business, siteUrl } from "@/config/site";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  await loadCms();
  return getArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  await loadCms();
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return pageMetadata({ title: article.title, description: article.dek, path: articleHref(article.slug), type: "article" });
}

const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  await loadCms();
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article, 3);
  const headings = article.sections.map((s) => s.heading).filter((h): h is string => Boolean(h));
  const org = { "@type": "Organization", name: business.name, url: siteUrl };

  return (
    <>
      <article aria-labelledby="article-title">
        {/* Header */}
        <header className="shell pt-[calc(var(--header-h)+2rem)]">
          <Breadcrumbs
            items={[
              { label: "Journal", href: "/journal" },
              { label: article.title, href: articleHref(article.slug) },
            ]}
          />
          <div className="grid-editorial mt-14 gap-y-8 md:mt-20">
            <div className="col-span-4 md:col-span-9 md:col-start-2">
              <p className="eyebrow fade-in flex flex-wrap items-center gap-x-3 gap-y-1 text-walnut" style={{ ["--d" as string]: "0.1s" }}>
                <span>{article.category}</span>
                <span aria-hidden="true" className="inline-block h-px w-6 bg-current opacity-50" />
                <span>{article.readingMinutes} min read</span>
                <span aria-hidden="true" className="inline-block h-px w-6 bg-current opacity-50" />
                <time dateTime={article.date}>{formatDate(article.date)}</time>
              </p>
              <h1 id="article-title" className="display-l fade-in mt-8" style={{ ["--d" as string]: "0.2s" }}>
                {article.title}
              </h1>
              <p className="lead fade-in mt-8 max-w-2xl text-stone-ink" style={{ ["--d" as string]: "0.45s" }}>
                {article.dek}
              </p>
            </div>
          </div>
        </header>

        {/* Cover */}
        <div className="mt-14 md:shell md:mt-20">
          <Plate media={article.cover} aspect="aspect-[4/3] sm:aspect-[21/9]" sizes="(min-width: 1440px) 1340px, 100vw" priority />
        </div>

        {/* Body */}
        <div className="section-tight shell">
          <div className="grid-editorial gap-y-12">
            {headings.length > 0 && (
              <nav aria-label="In this article" className="col-span-4 hidden lg:col-span-3 lg:block">
                <div className="sticky top-[calc(var(--header-h)+2rem)]">
                  <p className="eyebrow text-walnut">In this article</p>
                  <ol className="mt-6 space-y-3 border-l border-charcoal/15 pl-5 text-[0.875rem] text-stone-ink">
                    {headings.map((h) => (
                      <li key={h}>
                        <a href={`#${anchor(h)}`} className="link-reveal hover:text-charcoal">
                          {h}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              </nav>
            )}
            <div className="prose-craft col-span-4 md:col-span-8 md:col-start-3 lg:col-span-6 lg:col-start-5">
              {article.sections.map((s, i) => (
                <section key={i} aria-labelledby={s.heading ? anchor(s.heading) : undefined}>
                  {s.heading && <h2 id={anchor(s.heading)}>{s.heading}</h2>}
                  {s.paragraphs.map((p, j) => (
                    <p key={j} className={i === 0 && j === 0 ? "first-letter:float-left first-letter:mr-3 first-letter:font-serif first-letter:text-[4.2rem] first-letter:leading-[0.85] first-letter:text-walnut" : undefined}>
                      {p}
                    </p>
                  ))}
                  {s.list && (
                    <ul>
                      {s.list.map((li) => (
                        <li key={li}>{li}</li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
              <p className="meta mt-14 border-t border-charcoal/15 pt-6 text-stone-ink">
                General guidance only. Every door, room and material is different; specific advice should come from the person making your work.
              </p>
            </div>
          </div>
        </div>
      </article>

      {/* Soft CTA */}
      <section data-tone="dark" aria-labelledby="article-cta" className="on-dark section-tight bg-espresso text-ivory">
        <div className="shell grid-editorial gap-y-8">
          <div className="col-span-4 md:col-span-6 md:col-start-2">
            <SectionLabel className="text-bronze-light">Planning something?</SectionLabel>
            <h2 id="article-cta" className="display-s mt-6">
              If this has raised a question about your own home, <em className="text-bronze-light">ask us.</em>
            </h2>
          </div>
          <div className="col-span-4 self-end md:col-span-4 md:col-start-9">
            <EnquiryButton request={{ context: "general", path: articleHref(article.slug) }} label="Ask a question" variant="ghost" />
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section bg-parchment">
          <div className="shell">
            <div className="flex items-end justify-between gap-6">
              <div>
                <SectionLabel className="text-walnut">Keep reading</SectionLabel>
                <h2 id="related-title" className="display-m mt-6">
                  Related articles
                </h2>
              </div>
              <Link href="/journal" className="link-line eyebrow hidden min-h-11 items-center sm:inline-flex">
                The journal
              </Link>
            </div>
            <ul className="grid-editorial mt-12 gap-y-12 md:mt-16">
              {related.map((a, i) => (
                <li key={a.slug} className={i === 1 ? "col-span-4 md:mt-16" : "col-span-4"} data-reveal="up" data-reveal-delay={String(i * 0.08)}>
                  <Link href={articleHref(a.slug)} className="group block">
                    <Plate media={a.cover} aspect={i === 1 ? "aspect-[4/5]" : "aspect-[3/2]"} sizes="(min-width: 768px) 30vw, 100vw" zoom hideLabel />
                    <p className="eyebrow mt-5 text-walnut">{a.category}</p>
                    <h3 className="title mt-3">
                      <span className="link-reveal">{a.title}</span>
                    </h3>
                    <span className="eyebrow mt-4 inline-flex min-h-11 items-center gap-2">
                      Read
                      <ArrowRight className="size-3.5 transition-transform duration-500 group-hover:translate-x-1" strokeWidth={1.25} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.dek,
          datePublished: article.date,
          dateModified: article.date,
          articleSection: article.category,
          mainEntityOfPage: absoluteUrl(articleHref(article.slug)),
          author: org,
          publisher: org,
        }}
      />
    </>
  );
}
