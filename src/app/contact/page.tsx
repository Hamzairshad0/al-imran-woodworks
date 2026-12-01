import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { ArrowUpRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { business } from "@/config/site";
import { pageContent, titleLines } from "@/data/pages";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Enquire about doors, kitchens, wardrobes, beds, sofas and furniture with Al-Imran Wood Works, Lahore, on WhatsApp.",
  path: "/contact",
});

export default async function ContactPage() {
  await loadCms();
  const place = [business.location.city, business.location.country].filter(Boolean).join(", ");
  const contact = pageContent("contact"); // editable in WordPress → Site pages → Contact
  const send = contact.steps.map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0"), link: s.href && s.linkLabel ? { href: s.href, label: s.linkLabel } : undefined }));

  return (
    <section aria-labelledby="contact-title" className="pt-[calc(var(--header-h)+1rem)]">
      <div className="shell">
        <Breadcrumbs items={[{ label: "Contact", href: "/contact" }]} />
        <div className="grid-editorial mt-8 gap-y-10 pb-[var(--section-y-tight)]">
          <div className="col-span-4 md:col-span-6 md:row-span-2">
            <Plate media={contact.photo} aspect="aspect-[4/5]" sizes="(min-width: 768px) 50vw, 100vw" priority />
          </div>

          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <p className="index text-oxblood">(Enquire)</p>
            <h1 id="contact-title" className="display-xl mt-4">
              {titleLines(contact.title).map((line, i) => (
                <span key={i} className="rise-line" style={{ ["--i" as string]: i }}>
                  <span>{line}</span>
                </span>
              ))}
            </h1>
            <div className="fade-in mt-8 flex flex-col gap-3 xs:flex-row xs:flex-wrap xs:items-center" style={{ ["--d" as string]: "0.5s" }}>
              <EnquiryButton request={{ context: "general", path: "/contact" }} label="Enquire on WhatsApp" />
            </div>
            <p className="meta mt-3 text-graphite">{contact.note}</p>
          </div>

          <div className="col-span-4 self-end md:col-span-5 md:col-start-8">
            <p className="index text-graphite">(What to send)</p>
            <ol className="mt-3 border-t border-ink/15">
              {send.map((s) => (
                <li key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-ink/15 py-3.5">
                  <span className="index pt-1 text-oxblood">({s.n})</span>
                  <span>
                    <span className="block font-medium">{s.title}</span>
                    <span className="meta block text-graphite">
                      {s.text}
                      {s.link && (
                        <>
                          {" "}
                          <Link href={s.link.href} className="link-line text-ink">
                            {s.link.label}
                          </Link>
                        </>
                      )}
                    </span>
                  </span>
                </li>
              ))}
            </ol>

            <dl className="mt-8 grid grid-cols-2 gap-6">
              {place && (
                <div>
                  <dt className="index text-graphite">(Workshop)</dt>
                  <dd className="mt-1">
                    {business.location.address && <span className="block">{business.location.address}</span>}
                    {place}
                  </dd>
                </div>
              )}
              {business.phone && (
                <div>
                  <dt className="index text-graphite">(Phone)</dt>
                  <dd className="mt-1">
                    <a href={`tel:${business.phone.replace(/[^\d+]/g, "")}`} className="link-reveal">{business.phone}</a>
                  </dd>
                </div>
              )}
              {business.email && (
                <div>
                  <dt className="index text-graphite">(Email)</dt>
                  <dd className="mt-1 break-all">
                    <a href={`mailto:${business.email}`} className="link-reveal">{business.email}</a>
                  </dd>
                </div>
              )}
              {business.openingHours && (
                <div>
                  <dt className="index text-graphite">(Hours)</dt>
                  <dd className="mt-1">{business.openingHours}</dd>
                </div>
              )}
              <div>
                <dt className="index text-graphite">(Follow)</dt>
                <dd className="mt-1 flex flex-col">
                  {[business.social.instagram, business.social.facebook].map((s) => (
                    <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1.5">
                      <span className="link-reveal">{s.label}</span>
                      <ArrowUpRight className="size-3.5" strokeWidth={1.25} aria-hidden="true" />
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
