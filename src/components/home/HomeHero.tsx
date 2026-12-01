import Link from "next/link";
import { getImageProps } from "next/image";
import { ArrowRight } from "lucide-react";
import { EnquiryButton } from "@/components/enquiry/EnquiryButton";
import type { Asset } from "@/data/assets";

/**
 * Homepage hero: one monumental door photograph, art-directed (landscape ≥ 768px, portrait below),
 * a three-word headline and two clear actions: browse products, or enquire on WhatsApp. The reveal is pure CSS so the LCP image and text
 * paint without waiting for JavaScript; reduced motion shows the final frame.
 */
export function HomeHero({ landscape, portrait, eyebrow, title }: { landscape: Asset; portrait: Asset; eyebrow: string; title: string[] }) {
  const wide = landscape;
  const tall = portrait;
  const common = { alt: wide.alt, sizes: "100vw", fill: true } as const;
  const { props: desktop } = getImageProps({ ...common, src: wide.src! });
  const { props: mobile } = getImageProps({ ...common, src: tall.src!, fetchPriority: "high", loading: "eager" });

  return (
    <section data-tone="dark" aria-labelledby="hero-title" className="relative isolate h-[100svh] min-h-[34rem] overflow-hidden bg-ink text-bone">
      <div className="absolute inset-0">
        <div className="hero-media absolute inset-0">
          <picture>
            <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" />
            <img
              {...mobile}
              alt={wide.alt}
              className="absolute inset-0 size-full object-cover"
              style={{ objectPosition: wide.focus ?? "50% 50%" }}
            />
          </picture>
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(23,23,22,.45)_0%,rgba(23,23,22,0)_28%,rgba(23,23,22,0)_52%,rgba(23,23,22,.72)_100%)]" />

      <div className="shell relative flex h-full flex-col justify-end pb-[clamp(1.5rem,1rem+3vw,3.5rem)]">
        <p className="eyebrow hero-fade mb-[clamp(1rem,0.6rem+1.5vw,2rem)] flex items-center gap-3" style={{ "--d": "0.4s" } as React.CSSProperties}>
          <span aria-hidden="true" className="inline-block size-1.5 bg-blush" />
          {eyebrow}
        </p>
        <h1 id="hero-title" className="display-hero">
          {title.map((line, i) => (
            <span key={i} className="rise-line" style={{ "--i": i } as React.CSSProperties}>
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <div className="hero-fade mt-[clamp(1.5rem,1rem+2vw,2.75rem)] flex flex-wrap items-center gap-3" style={{ "--d": "0.6s" } as React.CSSProperties}>
          <Link href="/collections" className="btn btn-light">
            View our products
            <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden="true" />
          </Link>
          <EnquiryButton request={{ context: "general", path: "/" }} variant="ghost" label="Enquire on WhatsApp" />
        </div>
      </div>
    </section>
  );
}
