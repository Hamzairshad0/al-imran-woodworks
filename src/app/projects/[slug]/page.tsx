import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loadCms } from "@/lib/cms-runtime";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { ProductGallery } from "@/components/products/ProductGallery";
import { resolveMedia } from "@/data/assets";
import { categoryHref, getCategory } from "@/lib/catalogue";
import { getProject, getProjects, projectHref } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  await loadCms();
  return getProjects().map((p) => ({ slug: p.slug }));
}

/** Projects published in WordPress after the build render on first visit. */
export const dynamicParams = true;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  await loadCms();
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return pageMetadata({ title: project.title, description: project.summary || `${project.title} — a completed Al-Imran Wood Works project.`, path: projectHref(project.slug) });
}

/** A completed project, added and approved in WordPress. Unknown or retired project links go to /projects. */
export default async function ProjectPage({ params }: Params) {
  await loadCms();
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) redirect("/projects");

  const images = [project.cover, ...project.gallery].map(resolveMedia);
  const collections = project.categories.flatMap((c) => {
    const category = getCategory(c);
    return category ? [category] : [];
  });
  const facts = [
    ...(project.type ? [{ term: "Project", value: project.type }] : []),
    ...(project.city ? [{ term: "Location", value: project.city }] : []),
    ...(project.materials.length ? [{ term: "Materials", value: project.materials.join(", ") }] : []),
  ];

  return (
    <>
      <section aria-labelledby="project-title" className="pb-[var(--section-y-tight)] pt-[calc(var(--header-h)+1rem)]">
        <div className="shell">
          <Breadcrumbs
            items={[
              { label: "Projects", href: "/projects" },
              { label: project.title, href: projectHref(project.slug) },
            ]}
          />
          <div className="grid-editorial mt-6 gap-y-10">
            <div className="col-span-4 md:col-span-7">
              <ProductGallery images={images} title={project.title} />
            </div>

            <div className="col-span-4 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
              <p className="index text-oxblood">(Completed project)</p>
              <h1 id="project-title" className="display-m mt-3">
                {project.title}
              </h1>
              {project.summary && <p className="mt-5 text-[1.0625rem] leading-relaxed">{project.summary}</p>}

              {(facts.length > 0 || collections.length > 0) && (
                <dl className="mt-7 border-t border-ink/15">
                  {facts.map((f) => (
                    <div key={f.term} className="grid grid-cols-[7rem_1fr] border-b border-ink/15 py-3">
                      <dt className="index pt-1 text-graphite">{f.term}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                  {collections.length > 0 && (
                    <div className="grid grid-cols-[7rem_1fr] border-b border-ink/15 py-3">
                      <dt className="index pt-1 text-graphite">Products</dt>
                      <dd className="flex flex-wrap gap-x-3">
                        {collections.map((c) => (
                          <Link key={c.slug} href={categoryHref(c.slug)} className="link-line">
                            {c.name}
                          </Link>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="mt-7">
                <EnquiryButton request={{ context: "project", projectTitle: project.title, path: projectHref(project.slug) }} label="Enquire about something similar" />
              </div>
            </div>
          </div>

          {project.body.length > 0 && (
            <div className="mt-[var(--section-y-tight)] max-w-2xl space-y-5">
              {project.body.map((p, i) => (
                <p key={i} className="text-[1.0625rem] leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
