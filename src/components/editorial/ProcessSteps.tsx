import { pageContent } from "@/data/pages";
import { cn } from "@/lib/cn";

/** The stages of a commission as a numbered editorial ledger (editable in WordPress → Site pages → Process). */
export function ProcessSteps({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const dark = tone === "dark";
  return (
    <ol className={cn("border-t", dark ? "border-ivory/15" : "border-charcoal/15", className)}>
      {pageContent("process").steps.map((step, i) => (
        <li
          key={step.title}
          data-reveal="up"
          data-reveal-delay={String(Math.min(i, 3) * 0.06)}
          className={cn("grid-editorial gap-y-3 border-b py-7 md:py-9", dark ? "border-ivory/15" : "border-charcoal/15")}
        >
          <span className={cn("numeral col-span-1 text-[1.6rem] leading-none md:col-span-2", dark ? "text-bronze-light" : "text-walnut")}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="title col-span-3 md:col-span-4">{step.title}</h3>
          <p className={cn("col-span-4 max-w-xl text-[0.9375rem] md:col-span-6 md:col-start-7", dark ? "text-mist" : "text-stone-ink")}>{step.text}</p>
        </li>
      ))}
    </ol>
  );
}
