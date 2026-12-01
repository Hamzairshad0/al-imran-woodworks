import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { ArrowRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import { ProcessSteps } from "@/components/editorial/ProcessSteps";
import { getCategories, categoryHref } from "@/lib/catalogue";
import type { AssetId } from "@/data/assets";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata = pageMetadata({
  title: "Bespoke Woodwork",
  description:
    "Bespoke doors, kitchens, wardrobes, furniture and interior woodwork, designed for one room. For homeowners, architects, interior designers and contractors. Begin on WhatsApp.",
  path: "/bespoke",
});

const AUDIENCES = ["Homeowners", "Architects", "Interior designers", "Contractors"];

const SWATCHES: { media: AssetId; name: string }[] = [
  { media: "material-walnut", name: "Deep walnut tone" },
  { media: "material-teak", name: "Warm teak tone" },
  { media: "material-oak", name: "Pale oak tone" },
  { media: "material-ebony", name: "Ebony lacquer tone" },
];

const CUSTOMISATION = [
  { title: "Dimensions", text: "Height, width and depth made for the opening or wall — not rounded to the nearest standard size." },
  { title: "Patterns", text: "Grooves, panels, carving, geometric relief or CNC-routed designs, drawn for the proportions of the piece." },
  { title: "Finishes", text: "Lacquer, paint, melamine, laminate or a natural wood finish, chosen for the look and for the life the surface will lead." },
  { title: "Hardware", text: "Handles, pulls, hinges and locks discussed with the design, so the details belong to the whole." },
  { title: "Interior fittings", text: "Drawers, shelves, hanging rails and organisers planned around what you actually keep." },
  { title: "Matching joinery", text: "Doors, frames, panelling and furniture made to read as one family across a room or a house." },
];

/** Staggered placement for the six collections: offsets create an editorial rhythm, not a grid of tiles. */
const CREATE_LAYOUT = [
  { cls: "md:col-span-4", aspect: "aspect-[4/5]" },
  { cls: "md:col-span-4 md:mt-24", aspect: "aspect-[3/4]" },
  { cls: "md:col-span-4 md:mt-8", aspect: "aspect-square" },
  { cls: "md:col-span-4 md:-mt-16", aspect: "aspect-square" },
  { cls: "md:col-span-4 md:mt-8", aspect: "aspect-[4/5]" },
  { cls: "md:col-span-4 md:-mt-8", aspect: "aspect-[3/4]" },
];

export default async function BespokePage() {
  await loadCms();
  const categories = getCategories();

  return (
    <>
      {/* 1 — Introduction */}
      <section data-tone="dark" aria-labelledby="bespoke-title" className="on-dark relative isolate overflow-hidden bg-ebony text-ivory">
        <div className="absolute inset-0 -z-10">
          <Plate media="bespoke-hero" fill sizes="100vw" priority hideLabel drawingClassName="opacity-60" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "linear-gradient(90deg, rgba(22,17,14,.92) 0%, rgba(22,17,14,.7) 45%, rgba(22,17,14,.25) 100%), linear-gradient(180deg, rgba(22,17,14,.5), transparent 30%, rgba(22,17,14,.8))" }}
          />
        </div>
        <div className="shell flex min-h-[92svh] flex-col justify-between pb-10 pt-[calc(var(--header-h)+2rem)] md:pb-14">
          <Breadcrumbs items={[{ label: "Bespoke", href: "/bespoke" }]} tone="dark" />
          <div className="mt-24 max-w-4xl">
            <p className="eyebrow fade-in flex items-center gap-3 text-bronze-light" style={{ ["--d" as string]: "0.1s" }}>
              <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
              The bespoke studio
            </p>
            <h1 id="bespoke-title" className="display-xl mt-6">
              <span className="rise-line" style={{ ["--i" as string]: 0 }}>
                <span>Drawn for the room.</span>
              </span>
              <span className="rise-line" style={{ ["--i" as string]: 1 }}>
                <span className="italic text-bronze-light">Made for the life in it.</span>
              </span>
            </h1>
            <p className="lead fade-in mt-8 max-w-xl text-mist" style={{ ["--d" as string]: "0.7s" }}>
              Doors, kitchens, wardrobes, furniture and interior woodwork designed around one space — its proportions, its light and the people who use it.
            </p>
            <div className="fade-in mt-10 flex flex-col gap-3 xs:flex-row xs:flex-wrap" style={{ ["--d" as string]: "0.9s" }}>
              <EnquiryButton request={{ context: "bespoke", path: "/bespoke" }} label="Begin a consultation" variant="light" />
              <a href="#process" className="btn btn-ghost">
                How it works
              </a>
            </div>
          </div>
          <div className="fade-in mt-14 border-t border-ivory/15 pt-5" style={{ ["--d" as string]: "1.1s" }}>
            <p className="eyebrow flex flex-wrap gap-x-6 gap-y-2 text-mist">
              <span className="text-bronze-light">For</span>
              {AUDIENCES.map((a) => (
                <span key={a}>{a}</span>
              ))}
            </p>
          </div>
        </div>
      </section>

      {/* 2 — What we create */}
      <section aria-labelledby="create-title" className="section shell">
        <div className="grid-editorial gap-y-6">
          <div className="col-span-4 md:col-span-6">
            <SectionLabel index="01" className="text-walnut">
              What we create
            </SectionLabel>
            <h2 id="create-title" className="display-m mt-6" data-reveal="up">
              From the front door <em className="text-walnut">to the last shelf.</em>
            </h2>
          </div>
          <p className="col-span-4 self-end text-stone-ink md:col-span-4 md:col-start-9" data-reveal="up">
            Each collection can be made to measure. Many projects bring several together, so the entrance, the kitchen and the bedroom share one language.
          </p>
        </div>
        <ul className="grid-editorial mt-14 gap-y-12 md:mt-20 md:gap-y-20">
          {categories.map((c, i) => {
            const l = CREATE_LAYOUT[i % CREATE_LAYOUT.length] ?? CREATE_LAYOUT[0]!;
            return (
              <li key={c.slug} className={cn("col-span-4", l.cls)} data-reveal="up" data-reveal-delay={String((i % 3) * 0.08)}>
                <Link href={categoryHref(c.slug)} className="group block">
                  <Plate media={c.hero} aspect={l.aspect} sizes="(min-width: 768px) 30vw, 100vw" zoom />
                  <div className="mt-5 flex items-baseline gap-4">
                    <span className="numeral text-[1.1rem] text-walnut">{c.index}</span>
                    <h3 className="title">
                      <span className="link-reveal">{c.name}</span>
                    </h3>
                  </div>
                  <p className="mt-3 pl-8 text-[0.9375rem] text-stone-ink">{c.intro}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 3 — Design philosophy */}
      <section aria-labelledby="philosophy-title" className="section bg-parchment">
        <div className="shell grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-3">
            <SectionLabel index="02" className="text-walnut">
              Design philosophy
            </SectionLabel>
          </div>
          <div className="col-span-4 md:col-span-8 md:col-start-5">
            <h2 id="philosophy-title" className="display-l" data-reveal="up">
              Good woodwork <em className="text-walnut">belongs</em> to the architecture around it.
            </h2>
            <div className="mt-12 grid gap-8 text-stone-ink md:grid-cols-2 md:gap-10">
              <p data-reveal="up">
                We look at the room before the object. Ceiling heights, sight-lines, the fall of daylight and the way people move through a space all
                shape what a piece should be.
              </p>
              <p data-reveal="up" data-reveal-delay="0.08">
                Restraint does most of the work. A well-judged proportion, a clean shadow line or a single carved panel will outlast any trend. Detail is
                there to serve the whole, never to compete with it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 — Materials & finishes */}
      <section aria-labelledby="materials-title" className="section shell">
        <div className="grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-4">
            <SectionLabel index="03" className="text-walnut">
              Materials &amp; finishes
            </SectionLabel>
            <h2 id="materials-title" className="display-m mt-6" data-reveal="up">
              Chosen together, <em className="text-walnut">explained plainly.</em>
            </h2>
            <p className="mt-8 text-stone-ink" data-reveal="up">
              Solid wood, semi-solid, MDF, fiber and PVC constructions; lacquer, paint, melamine and laminate surfaces. We will talk through how each
              one looks, feels and wears, and which suits your room.
            </p>
            <Link href="/materials" className="btn btn-outline mt-10">
              Materials &amp; finishes
              <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
          <ul className="col-span-4 grid grid-cols-2 gap-x-4 gap-y-10 md:col-span-7 md:col-start-6 md:grid-cols-4 md:gap-x-5">
            {SWATCHES.map((s, i) => (
              <li key={s.media} className={i % 2 === 1 ? "md:mt-16" : undefined} data-reveal="up" data-reveal-delay={String(i * 0.06)}>
                <Plate media={s.media} aspect="aspect-[1/2]" sizes="(min-width: 768px) 14vw, 45vw" hideLabel />
                <p className="meta mt-3 text-charcoal">{s.name}</p>
              </li>
            ))}
            <li className="col-span-2 md:col-span-4">
              <p className="meta text-stone-ink">Generated material studies. Final species, colour and finish are confirmed at consultation.</p>
            </li>
          </ul>
        </div>
      </section>

      {/* 5 — Consultation process */}
      <section id="process" data-tone="dark" aria-labelledby="process-title" className="on-dark section bg-ebony text-ivory">
        <div className="shell">
          <div className="grid-editorial gap-y-6">
            <div className="col-span-4 md:col-span-6">
              <SectionLabel index="04" className="text-bronze-light">
                Consultation process
              </SectionLabel>
              <h2 id="process-title" className="display-m mt-6" data-reveal="up">
                Six steps, <em className="text-bronze-light">no surprises.</em>
              </h2>
            </div>
            <p className="col-span-4 self-end text-mist md:col-span-4 md:col-start-9" data-reveal="up">
              Whether you are a homeowner with photographs or a designer with drawings, the process is the same — and you are part of every stage.
            </p>
          </div>
          <ProcessSteps tone="dark" className="mt-14 md:mt-20" />
        </div>
      </section>


      {/* 7 — Customisation */}
      <section aria-labelledby="custom-title" className="section bg-gallery">
        <div className="shell grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-4">
            <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
              <SectionLabel index="06" className="text-walnut">
                Customisation
              </SectionLabel>
              <h2 id="custom-title" className="display-m mt-6" data-reveal="up">
                Everything <em className="text-walnut">is a decision.</em>
              </h2>
              <p className="mt-8 max-w-sm text-stone-ink" data-reveal="up">
                Bespoke means each of these is open to discussion. Tell us what matters most, and we will help with the rest.
              </p>
            </div>
          </div>
          <dl className="col-span-4 grid gap-x-10 md:col-span-7 md:col-start-6 md:grid-cols-2">
            {CUSTOMISATION.map((c, i) => (
              <div key={c.title} className="border-t border-charcoal/15 py-8" data-reveal="up" data-reveal-delay={String((i % 2) * 0.06)}>
                <dt className="flex items-baseline gap-4">
                  <span className="numeral text-[1rem] text-walnut">{String(i + 1).padStart(2, "0")}</span>
                  <span className="title">{c.title}</span>
                </dt>
                <dd className="mt-3 pl-9 text-[0.9375rem] text-stone-ink">{c.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 8 — WhatsApp consultation */}
      <section data-tone="dark" aria-labelledby="consult-title" className="on-dark section relative overflow-hidden bg-espresso text-ivory">
        <div className="shell grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="07" className="text-bronze-light">
              Consultation
            </SectionLabel>
            <h2 id="consult-title" className="display-l mt-8" data-reveal="up">
              Start with a message. <em className="text-bronze-light">We will take it from there.</em>
            </h2>
          </div>
          <div className="col-span-4 self-end md:col-span-4 md:col-start-9">
            <p className="text-mist" data-reveal="up">It helps to include:</p>
            <ul className="mt-4 border-t border-ivory/15 text-[0.9375rem]" data-reveal="up">
              {["Photographs of the space", "Rough measurements", "Drawings or elevations, if you have them", "References you like", "Your timeline and city"].map((x) => (
                <li key={x} className="border-b border-ivory/15 py-3 text-ivory">
                  {x}
                </li>
              ))}
            </ul>
            <div className="mt-8" data-reveal="up">
              <EnquiryButton request={{ context: "bespoke", path: "/bespoke" }} label="Consult on WhatsApp" variant="light" className="w-full" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
