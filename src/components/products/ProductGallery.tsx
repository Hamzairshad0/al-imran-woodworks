"use client";

import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PlateView } from "@/components/ui/PlateView";
import { cn } from "@/lib/cn";
import type { Asset } from "@/data/assets";

interface Props {
  images: Asset[];
  title: string;
}

/**
 * Showroom gallery: one large plate with a slow crossfade, thumbnails as real buttons.
 * Keyboard: ←/→ (and Home/End) on the thumbnail rail or the stage; swipe on touch.
 */
export function ProductGallery({ images, title }: Props) {
  const [index, setIndex] = useState(0);
  const uid = useId();
  const thumbs = useRef<Array<HTMLButtonElement | null>>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = images.length;
  const multi = n > 1;
  const first = images[0];
  // The stage takes the first photograph's own proportions (kept between 4:5 and 3:2), so the catalogue
  // photo is shown whole — product photos often carry the model number at the top. Placeholders stay 4:5.
  const ratio = first?.width && first.height ? Math.min(3 / 2, Math.max(4 / 5, first.width / first.height)) : 4 / 5;

  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setIndex(next);
    if (focus) thumbs.current[next]?.focus();
  };

  const onKey = (e: React.KeyboardEvent, focus: boolean) => {
    if (!multi) return;
    if (e.key === "ArrowRight") go(index + 1, focus);
    else if (e.key === "ArrowLeft") go(index - 1, focus);
    else if (e.key === "Home") go(0, focus);
    else if (e.key === "End") go(n - 1, focus);
    else return;
    e.preventDefault();
  };

  return (
    <div role="region" aria-roledescription="gallery" aria-label={`${title} — images`}>
      <div
        className="relative touch-pan-y select-none overflow-hidden bg-parchment"
        style={{ aspectRatio: ratio }}
        tabIndex={multi ? 0 : undefined}
        aria-describedby={multi ? `${uid}-status` : undefined}
        onKeyDown={(e) => onKey(e, false)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) touch.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          const t = e.changedTouches[0];
          touch.current = null;
          if (!start || !t || !multi) return;
          const dx = t.clientX - start.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - start.y)) go(index + (dx < 0 ? 1 : -1));
        }}
      >
        {images.map((m, i) => (
          <div
            key={i}
            aria-hidden={i !== index}
            className={cn("absolute inset-0 transition-[opacity,transform] duration-[1100ms] ease-craft", i === index ? "opacity-100" : "scale-[1.015] opacity-0")}
          >
            {/* never crop product photographs; a photo of other proportions sits on a blurred copy of itself */}
            <PlateView asset={m} fill fit="contain" sizes="(min-width: 1024px) 56vw, 100vw" priority={i === 0} />
          </div>
        ))}

        {multi && (
          <>
            <div className="pointer-events-none absolute right-4 top-4 bg-ivory/90 px-3 py-1.5 text-charcoal">
              <span id={`${uid}-status`} className="meta numeral" aria-live="polite">
                Image {index + 1} of {n}
              </span>
            </div>
            <div className="absolute bottom-0 right-0 flex">
              <button type="button" onClick={() => go(index - 1)} className="grid size-12 place-items-center bg-ivory/90 text-charcoal transition-colors hover:bg-ivory" aria-label="Previous image">
                <ArrowLeft className="size-4" strokeWidth={1.25} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(index + 1)} className="grid size-12 place-items-center border-l border-linen bg-ivory/90 text-charcoal transition-colors hover:bg-ivory" aria-label="Next image">
                <ArrowRight className="size-4" strokeWidth={1.25} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>

      {multi && (
        <div role="group" aria-label="Choose image" className="mt-3 flex gap-3" onKeyDown={(e) => onKey(e, true)}>
          {images.map((m, i) => (
            <button
              key={i}
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              type="button"
              onClick={() => go(i)}
              aria-label={`Image ${i + 1} of ${n}`}
              aria-current={i === index ? "true" : undefined}
              tabIndex={i === index ? 0 : -1}
              className={cn(
                "relative w-16 shrink-0 outline-offset-2 transition-opacity duration-500 md:w-20",
                i === index ? "opacity-100" : "opacity-55 hover:opacity-90",
              )}
            >
              <PlateView asset={m} aspect="aspect-[4/5]" sizes="80px" hideLabel drawingClassName="opacity-80" />
              <span aria-hidden="true" className={cn("absolute -bottom-2 left-0 h-px bg-charcoal transition-all duration-700 ease-craft", i === index ? "w-full" : "w-0")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
