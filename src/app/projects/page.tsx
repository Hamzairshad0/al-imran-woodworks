import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { pageContent } from "@/data/pages";
import { getProjects, projectHref } from "@/lib/projects";
import { ArrowUpRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Rail } from "@/components/ui/Rail";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { business } from "@/config/site";
import { categoryHref, getCategories } from "@/lib/catalogue";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Projects",
  description: "Completed Al-Imran Wood Works projects, published as they are photographed and approved by our clients. See recent work on Instagram and Facebook.",
  path: "/projects",
});

/**
 * Projects: documented, client-approved projects only. None have been supplied yet
 * (docs/BUSINESS-DETAILS.md), so this page points to the business's own published work
 * rather than presenting stock photography as completed projects.
 */
export default async function ProjectsPage() {
  await loadCms();
  const categories = getCategories();
  const projects = getProjects();
  const intro = pageContent("projects").intro; // editable in WordPress → Site pages → Projects
  return (
    <>
      <section aria-labelledby="projects-title" className="pt-[calc(var(--header-h)+1rem)]">
        <div className="shell">
          <Breadcrumbs items={[{ label: "Projects", href: "/projects" }]} />
          <div className="grid-editorial mt-[clamp(2rem,1rem+4vw,5rem)] items-end gap-y-8 pb-[var(--section-y-tight)]">
            <h1 id="projects-title" className="display-hero col-span-4 text-[clamp(2.6rem,0.4rem+10.4vw,12.5rem)] md:col-span-8">
              <span className="rise-line">
                <span>Projects</span>
              </span>
            </h1>
            <div className="fade-in col-span-4 md:col-span-4 md:pb-3" style={{ ["--d" as string]: "0.4s" }}>
              <p className="text-[0.9375rem] leading-relaxed text-graphite">{intro}</p>
              <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-2">
                {[business.social.instagram, business.social.facebook].map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="eyebrow group inline-flex min-h-11 items-center gap-2">
                      <span className="link-reveal py-1">{s.label}</span>
                      <ArrowUpRight className="size-3.5" strokeWidth={1.25} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {projects.length > 0 && (
        <section aria-labelledby="projects-list" className="pb-[var(--section-y-tight)]">
          <div className="shell">
            <h2 id="projects-list" className="sr-only">
              Completed projects
            </h2>
            <ul className="grid gap-x-[clamp(0.75rem,0.4rem+1.4vw,1.5rem)] gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={projectHref(p.slug)} className="group block">
                    <Plate media={p.cover} aspect="aspect-[4/5]" sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw" zoom hideLabel />
                    <h3 className="title mt-4">{p.title}</h3>
                    {(p.type || p.city) && <p className="meta mt-1 text-graphite">{[p.type, p.city].filter(Boolean).join(" · ")}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="projects-services" className="bg-bone-2 py-[var(--section-y-tight)]">
        <div className="shell">
          <Rail
            label="Products"
            heading={
              <h2 id="projects-services" className="display-s">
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

      <section aria-labelledby="projects-cta" className="section-tight">
        <div className="shell flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 id="projects-cta" className="display-l max-w-3xl">
            Your room could be next.
          </h2>
          <EnquiryButton request={{ context: "general", path: "/projects" }} label="Enquire on WhatsApp" />
        </div>
      </section>
    </>
  );
}
