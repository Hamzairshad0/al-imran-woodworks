import { resolveMedia, type Asset, type AssetId } from "@/data/assets";
import { cmsPages } from "@/data/cms";
import { PROCESS_STEPS } from "@/components/editorial/process";

/**
 * SITE PAGES — wording and photos of the fixed pages, editable in WordPress (Site pages).
 * These defaults are what the site shows until a field is filled in WordPress; an empty field
 * falls back to its default. Multi-line titles break at each new line.
 * Steps are written in WordPress one per line as "Title | Text" (contact steps may add "| /link | Link label").
 */

export interface Step {
  title: string;
  text: string;
  href?: string;
  linkLabel?: string;
}

type Photo = AssetId | Asset;

export const PAGE_DEFAULTS = {
  home: {
    heroEyebrow: "Al-Imran Wood Works",
    heroTitle: "The art\nof wood.",
    heroPhoto: "door-hero" as Photo,
    heroPhotoMobile: "door-hero-portrait" as Photo,
    productsTitle: "Our Products",
    productsLine: "Nine collections, each made to order in our Lahore workshop.",
    featuredTitle: "Featured Work",
    aboutTitle: "About Us",
    aboutText: "Al-Imran Wood Works makes doors, kitchens, wardrobes and furniture to order in Lahore — measured for your home and finished by hand.",
    aboutPhoto: "about-workshop" as Photo,
    contactTitle: "Let’s make\nsomething.",
    contactText: "Send us a photo of your room, a sketch or the design you like. We reply on WhatsApp.",
    contactPhoto: "contact-door" as Photo,
  },
  about: {
    title: "The workshop",
    photo: "about-workshop" as Photo,
    /** Optional story paragraphs under the company name (none until the business supplies them). */
    story: [] as string[],
    ctaTitle: "Tell us about the room.",
  },
  contact: {
    title: "Start with\na photograph.",
    photo: "contact-door" as Photo,
    note: "We prepare the message; you review it before sending.",
    steps: [
      { title: "A photograph of the space", text: "Each wall straight-on, in daylight." },
      { title: "Rough measurements", text: "Width, height and ceiling height are enough to begin.", href: "/journal/measuring-a-door-opening", linkLabel: "How to measure an opening" },
      { title: "A reference you like", text: "A door, a sofa, a room — or anything you don't want." },
    ] as Step[],
  },
  process: {
    steps: PROCESS_STEPS.map((s) => ({ title: s.title, text: s.text })) as Step[],
  },
  projects: {
    intro: "Completed projects are published here as they are photographed and approved by our clients. Until then, see recent work where the workshop shares it.",
  },
};

export type PageSlug = keyof typeof PAGE_DEFAULTS;

const isPhoto = (v: unknown): v is Asset => !!v && typeof v === "object" && typeof (v as Asset).src === "string";
const isStep = (v: unknown): v is Step => !!v && typeof v === "object" && typeof (v as Step).title === "string";

/** A page's content: WordPress values where filled, defaults elsewhere. Photos come back resolved. */
export function pageContent<K extends PageSlug>(slug: K) {
  const defaults = PAGE_DEFAULTS[slug] as Record<string, unknown>;
  const edits = cmsPages()[slug] ?? {};
  const out: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(defaults)) {
    const v = edits[key];
    if (typeof def === "string" && !key.toLowerCase().includes("photo")) out[key] = typeof v === "string" && v.trim() ? v : def;
    else if (Array.isArray(def)) {
      const list = Array.isArray(v) ? v.filter((x) => (def.length && typeof def[0] === "object" ? isStep(x) : typeof x === "string" && x.trim())) : [];
      out[key] = list.length ? list : def;
    } else out[key] = isPhoto(v) ? v : resolveMedia(def as Photo);
  }
  return out as { [P in keyof (typeof PAGE_DEFAULTS)[K]]: (typeof PAGE_DEFAULTS)[K][P] extends Photo ? Asset : (typeof PAGE_DEFAULTS)[K][P] };
}

/** "The art\nof wood." → ["The art", "of wood."] for the line-by-line title reveal. */
export const titleLines = (title: string) => title.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
