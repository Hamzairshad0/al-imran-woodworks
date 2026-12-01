import Link from "next/link";
import { loadCms } from "@/lib/cms-runtime";
import { ArrowRight } from "lucide-react";
import { Plate } from "@/components/ui/Plate";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ClosingCta } from "@/components/editorial/ClosingCta";
import type { AssetId } from "@/data/assets";
import { articleHref } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/cn";

export const metadata = pageMetadata({
  title: "Materials & Finishes",
  description:
    "Solid wood, semi-solid, MDF, fiber and PVC explained, with lacquer, paint, melamine, laminate and veneer surfaces. Honest strengths, limits, care and how to choose.",
  path: "/materials",
});

const LIBRARY: { media: AssetId; name: string; note: string }[] = [
  { media: "material-walnut", name: "Deep walnut tone", note: "Dark, warm and quiet. Suits entrances and panelled rooms." },
  { media: "material-teak", name: "Warm teak tone", note: "Golden-brown with a lively grain. Familiar and generous." },
  { media: "material-oak", name: "Pale oak tone", note: "Light and calm. Opens up kitchens and smaller rooms." },
  { media: "material-ebony", name: "Ebony lacquer tone", note: "Near-black and architectural. A strong, modern threshold." },
];

const CONSTRUCTIONS = [
  {
    name: "Solid wood",
    what: "Timber throughout — stiles, rails and panels cut from wood rather than board.",
    strengths: "Depth for carving and mouldings; substantial weight; can be planed, repaired and refinished over its life.",
    consider: "Moves with humidity, so joinery and sealing must allow for it. Quality depends on the species and how well it was dried.",
  },
  {
    name: "Semi-solid",
    what: "Usually a solid timber frame with an engineered core or panels. The term is used loosely.",
    strengths: "More stable than solid timber across large panels, with solid wood where hinges and locks are fixed.",
    consider: "Constructions vary widely — always ask exactly what is inside, and how the edges are protected.",
  },
  {
    name: "MDF",
    what: "Medium-density fibreboard: fine wood fibres bonded with resin into dense, grainless sheets.",
    strengths: "Very stable and smooth. Takes paint and lacquer beautifully, and is ideal for crisp CNC-routed patterns.",
    consider: "Swells if water reaches it, especially at edges. Best used indoors, fully sealed on every face and edge.",
  },
  {
    name: "Fiber",
    what: "The trade name for doors moulded from glass-fibre-reinforced plastic, often finished to resemble wood or paint.",
    strengths: "Not troubled by water as wood and board are, so often chosen for bathrooms and damp rooms. Generally lighter.",
    consider: "Cannot be planed, re-carved or refinished like timber. Designs are set by the moulds available.",
  },
  {
    name: "PVC",
    what: "Extruded plastic profiles, sometimes with a foam-filled or reinforced core.",
    strengths: "Light, easy to clean and unaffected by water — practical for bathrooms, kitchens and utility spaces.",
    consider: "Less suited to a formal entrance. Dark colours in strong, direct sun can be prone to fading and movement.",
  },
];

const FINISHES = [
  {
    name: "Lacquer & paint",
    text: "Sprayed in several coats onto a smooth board and finished matt, satin or gloss. Seamless, wraps edges and routed profiles, in almost any colour. Less tolerant of knocks than laminate, but can be repaired and resprayed.",
    tag: null,
  },
  {
    name: "Melamine",
    text: "A resin-impregnated decorative paper fused directly onto board. Hard, even and easy to clean, and economical — common for carcasses, wardrobe interiors and shelving. Deep chips are hard to repair invisibly.",
    tag: null,
  },
  {
    name: "Laminate",
    text: "A dense, separate sheet pressed from layers of resin-impregnated paper, then bonded to board. Tougher than melamine against wear, impact and heat — widely used for kitchen shutters and worktops.",
    tag: null,
  },
  {
    name: "Veneer",
    text: "A thin slice of real timber bonded to a stable board and sealed. Genuine grain over large, flat panels. Real wood, so it can deepen or fade in sunlight and its finish needs looking after.",
    tag: "Ask us",
  },
];

const CHOOSING = [
  {
    situation: "A main entrance, exposed to sun and rain",
    consider: "Exposure is the deciding factor. Construction and finish both have to work hard; shelter helps any door.",
    often: "Solid or well-made semi-solid, fully sealed",
  },
  {
    situation: "A formal entrance under a deep porch",
    consider: "More freedom of choice. Pattern, proportion and weight can lead the decision.",
    often: "Solid, semi-solid, or lacquered MDF",
  },
  {
    situation: "Interior doors through the house",
    consider: "Weight, sound, appearance and budget. Consistency from room to room matters.",
    often: "MDF, semi-solid or solid",
  },
  {
    situation: "Bathrooms and wet areas",
    consider: "Water resistance first. Wood and board need careful sealing and good ventilation.",
    often: "Fiber or PVC",
  },
  {
    situation: "Kitchen shutters that see daily wear",
    consider: "Heat, grease, knocks and cleaning. Edges near the sink and hob are tested most.",
    often: "Laminate, or lacquer for a seamless look",
  },
  {
    situation: "Wardrobe and cabinet interiors",
    consider: "Durability and easy cleaning matter more than figure or grain.",
    often: "Melamine-faced board",
  },
];

const CARE = [
  { title: "Dust gently", text: "Wipe with a soft, dry or barely damp cloth, with the grain. Dust is abrasive over time." },
  { title: "Keep water brief", text: "Wipe splashes promptly, especially near bottom edges, sinks and dishwashers. Never soak a surface." },
  { title: "Avoid harsh cleaners", text: "Solvents, bleach and abrasive pads dull and strip finishes. Mild soap in water is usually enough." },
  { title: "Respect the seasons", text: "Wood swells a little in the monsoon and shrinks in dry heat. Do not plane a sticking door mid-season." },
  { title: "Watch the sun", text: "UV fades colour and breaks down finishes. Shade exposed entrances and renew exterior finishes as needed." },
  { title: "Check the hardware", text: "Tighten hinge screws and lightly lubricate locks and hinges, so heavy doors do not drop and rub." },
];

export default async function MaterialsPage() {
  await loadCms();
  return (
    <>
      {/* 1 — Hero */}
      <section aria-labelledby="materials-title" className="shell pb-[var(--section-y-tight)] pt-[calc(var(--header-h)+2rem)]">
        <Breadcrumbs items={[{ label: "Materials & Finishes", href: "/materials" }]} />
        <div className="grid-editorial mt-16 gap-y-12 md:mt-24">
          <div className="col-span-4 md:col-span-6">
            <p className="eyebrow fade-in flex items-center gap-3 text-walnut" style={{ ["--d" as string]: "0.1s" }}>
              <span aria-hidden="true" className="inline-block h-px w-8 bg-current" />
              Materials &amp; finishes
            </p>
            <h1 id="materials-title" className="display-xl mt-6">
              <span className="rise-line" style={{ ["--i" as string]: 0 }}>
                <span>Materials,</span>
              </span>
              <span className="rise-line" style={{ ["--i" as string]: 1 }}>
                <span className="italic text-walnut">honestly</span>
              </span>
              <span className="rise-line" style={{ ["--i" as string]: 2 }}>
                <span className="italic text-walnut">explained.</span>
              </span>
            </h1>
            <p className="lead fade-in mt-10 max-w-lg text-stone-ink" style={{ ["--d" as string]: "0.7s" }}>
              What a piece is made of decides how it ages. Here is a plain guide to the constructions and surfaces we work with — their strengths,
              their limits, and how to care for them.
            </p>
            <nav aria-label="On this page" className="fade-in mt-10" style={{ ["--d" as string]: "0.9s" }}>
              <ul className="flex flex-wrap gap-2">
                {[
                  ["#library", "Library"],
                  ["#construction", "Construction"],
                  ["#finishes", "Finishes"],
                  ["#choosing", "How to choose"],
                  ["#care", "Care"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} className="chip">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="col-span-4 md:col-span-5 md:col-start-8">
            <Plate media="materials-hero" aspect="aspect-[4/5]" sizes="(min-width: 768px) 40vw, 100vw" priority />
          </div>
        </div>
      </section>

      {/* 2 — Library */}
      <section id="library" aria-labelledby="library-title" className="section bg-gallery">
        <div className="shell">
          <div className="grid-editorial gap-y-6">
            <div className="col-span-4 md:col-span-6">
              <SectionLabel index="01" className="text-walnut">
                The library
              </SectionLabel>
              <h2 id="library-title" className="display-m mt-6" data-reveal="up">
                Four tones <em className="text-walnut">to begin with.</em>
              </h2>
            </div>
            <p className="col-span-4 self-end text-stone-ink md:col-span-4 md:col-start-9" data-reveal="up">
              Tone studies, not a fixed palette. The final species, colour and finish of your piece are discussed and confirmed at consultation.
            </p>
          </div>
          <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:mt-20 md:grid-cols-4 md:gap-x-6">
            {LIBRARY.map((m, i) => (
              <li key={m.media} className={cn(i % 2 === 1 && "mt-10 md:mt-20")} data-reveal="up" data-reveal-delay={String(i * 0.07)}>
                <Plate media={m.media} aspect="aspect-[3/4]" sizes="(min-width: 768px) 22vw, 48vw" />
                <p className="numeral mt-5 text-[0.95rem] text-walnut">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="title mt-1">{m.name}</h3>
                <p className="mt-2 text-[0.875rem] text-stone-ink">{m.note}</p>
              </li>
            ))}
          </ul>
          <div className="mt-16 md:mt-24" data-reveal="mask">
            <Plate media="material-wide" aspect="aspect-[16/9] md:aspect-[21/9]" sizes="(min-width: 1440px) 1340px, 100vw" />
          </div>
        </div>
      </section>

      {/* 3 — Construction */}
      <section id="construction" data-tone="dark" aria-labelledby="construction-title" className="on-dark section bg-ebony text-ivory">
        <div className="shell">
          <div className="grid-editorial gap-y-6">
            <div className="col-span-4 md:col-span-7">
              <SectionLabel index="02" className="text-bronze-light">
                Construction
              </SectionLabel>
              <h2 id="construction-title" className="display-m mt-6" data-reveal="up">
                Five ways to build a door — <em className="text-bronze-light">and what each asks of you.</em>
              </h2>
            </div>
          </div>
          <div className="mt-14 border-t border-ivory/15 md:mt-20">
            {CONSTRUCTIONS.map((c, i) => (
              <article key={c.name} className="grid-editorial gap-y-5 border-b border-ivory/15 py-10 md:py-14" data-reveal="up">
                <p className="numeral col-span-1 text-[1.1rem] text-bronze-light">{String(i + 1).padStart(2, "0")}</p>
                <div className="col-span-3 md:col-span-4">
                  <h3 className="display-s">{c.name}</h3>
                  <p className="mt-4 text-[0.9375rem] text-mist">{c.what}</p>
                </div>
                <dl className="col-span-4 grid gap-6 sm:grid-cols-2 md:col-span-6 md:col-start-7 md:gap-8">
                  <div>
                    <dt className="eyebrow text-bronze-light">Strengths</dt>
                    <dd className="mt-3 text-[0.9375rem] text-ivory/90">{c.strengths}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-bronze-light">Consider</dt>
                    <dd className="mt-3 text-[0.9375rem] text-ivory/90">{c.consider}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
          <Link href={articleHref("choosing-an-entrance-door")} className="link-line eyebrow mt-12 inline-flex min-h-11 items-center gap-2 text-ivory">
            Read: choosing an entrance door
            <ArrowRight className="size-3.5" strokeWidth={1.25} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 4 — Surface finishes */}
      <section id="finishes" aria-labelledby="finishes-title" className="section bg-parchment">
        <div className="shell grid-editorial gap-y-14">
          <div className="col-span-4 md:col-span-4">
            <div className="md:sticky md:top-[calc(var(--header-h)+2rem)]">
              <SectionLabel index="03" className="text-walnut">
                Surface finishes
              </SectionLabel>
              <h2 id="finishes-title" className="display-m mt-6" data-reveal="up">
                The surface <em className="text-walnut">you live with.</em>
              </h2>
              <p className="mt-8 max-w-sm text-stone-ink" data-reveal="up">
                Construction decides how a piece behaves. The surface decides how it looks, feels and wears every day.
              </p>
              <div className="mt-10 hidden w-3/5 md:block">
                <Plate media="material-ebony" aspect="aspect-[3/4]" sizes="(min-width: 768px) 18vw, 100vw" reveal="mask" />
              </div>
            </div>
          </div>
          <div className="col-span-4 grid gap-x-10 md:col-span-7 md:col-start-6 md:grid-cols-2">
            {FINISHES.map((f, i) => (
              <article key={f.name} className={cn("border-t border-charcoal/20 pb-12 pt-8", i % 2 === 1 && "md:mt-20")} data-reveal="up">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="display-s">{f.name}</h3>
                  {f.tag && <span className="eyebrow shrink-0 border border-walnut/40 px-2.5 py-1.5 text-walnut">{f.tag}</span>}
                </div>
                <p className="mt-5 text-[0.9375rem] text-stone-ink">{f.text}</p>
                {f.tag && <p className="meta mt-4 text-charcoal">Veneer work is discussed project by project — ask us about it at consultation.</p>}
              </article>
            ))}
            <Link
              href={articleHref("understanding-surface-finishes")}
              className="link-line eyebrow inline-flex min-h-11 items-center gap-2 self-start justify-self-start md:col-span-2"
            >
              Read: understanding surface finishes
              <ArrowRight className="size-3.5" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5 — How to choose */}
      <section id="choosing" aria-labelledby="choosing-title" className="section shell">
        <div className="grid-editorial gap-y-6">
          <div className="col-span-4 md:col-span-7">
            <SectionLabel index="04" className="text-walnut">
              How to choose
            </SectionLabel>
            <h2 id="choosing-title" className="display-m mt-6" data-reveal="up">
              Start with the place, <em className="text-walnut">not the catalogue.</em>
            </h2>
          </div>
          <p className="col-span-4 self-end text-stone-ink md:col-span-4 md:col-start-9" data-reveal="up">
            A rough guide, not a rule. Every opening and room is different, and we will talk through the options for yours.
          </p>
        </div>
        <div className="mt-14 md:mt-20">
          <div aria-hidden="true" className="eyebrow hidden border-b border-charcoal/30 pb-4 text-stone-ink md:grid md:grid-cols-12 md:gap-x-8">
            <span className="col-span-4">Where it goes</span>
            <span className="col-span-5">What matters</span>
            <span className="col-span-3">Often considered</span>
          </div>
          <dl>
            {CHOOSING.map((c) => (
              <div key={c.situation} className="grid gap-3 border-b border-charcoal/15 py-7 md:grid-cols-12 md:gap-x-8 md:py-9" data-reveal="up">
                <dt className="title md:col-span-4">{c.situation}</dt>
                <dd className="text-[0.9375rem] text-stone-ink md:col-span-5">
                  <span className="sr-only">What matters: </span>
                  {c.consider}
                </dd>
                <dd className="md:col-span-3">
                  <span className="eyebrow mb-1 block text-walnut md:sr-only">Often considered</span>
                  <span className="font-serif text-[1.2rem] italic leading-snug text-walnut">{c.often}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 6 — Care */}
      <section id="care" aria-labelledby="care-title" className="section bg-gallery">
        <div className="shell grid-editorial gap-y-12">
          <div className="col-span-4 md:col-span-5">
            <SectionLabel index="05" className="text-walnut">
              Care
            </SectionLabel>
            <h2 id="care-title" className="display-m mt-6" data-reveal="up">
              Small habits, <em className="text-walnut">long life.</em>
            </h2>
            <div className="mt-10 md:w-4/5">
              <Plate media="material-teak" aspect="aspect-[4/3]" sizes="(min-width: 768px) 32vw, 100vw" reveal="mask" />
            </div>
            <Link href={articleHref("caring-for-wooden-doors")} className="link-line eyebrow mt-8 inline-flex min-h-11 items-center gap-2">
              Read: caring for wooden doors through the seasons
              <ArrowRight className="size-3.5 shrink-0" strokeWidth={1.25} aria-hidden="true" />
            </Link>
          </div>
          <ol className="col-span-4 md:col-span-6 md:col-start-7">
            {CARE.map((c, i) => (
              <li key={c.title} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-t border-charcoal/15 py-6 last:border-b" data-reveal="up">
                <span className="numeral pt-0.5 text-[1rem] text-walnut">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="title">{c.title}</h3>
                  <p className="mt-2 text-[0.9375rem] text-stone-ink">{c.text}</p>
                </div>
              </li>
            ))}
            <li className="pt-6">
              <p className="meta text-stone-ink">General guidance. Ask about the specific finish on your piece and how it should be maintained.</p>
            </li>
          </ol>
        </div>
      </section>

      <ClosingCta
        index="06"
        eyebrow="Advice"
        heading={
          <>
            Not sure which <em className="text-bronze-light">is right for you?</em>
          </>
        }
        body="Tell us where the piece will go and how it will be used. We will talk through the materials and finishes that suit it."
        request={{ context: "general", path: "/materials" }}
        label="Ask about materials"
        secondary={{ href: "/bespoke", label: "The bespoke service" }}
      />
    </>
  );
}
