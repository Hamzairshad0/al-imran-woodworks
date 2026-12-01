import { describe, expect, it, vi } from "vitest";

const photo = { status: "original", src: "https://cms.example.com/wp-content/uploads/hero.jpg", width: 1600, height: 900, alt: "Hero", brief: "", surface: "walnut-panel" };

vi.mock("@/data/cms-snapshot.json", () => ({
  default: {
    pages: {
      home: { heroTitle: "Made\nby hand.", heroPhoto: photo, productsLine: "   " },
      contact: { steps: [{ title: "Only one step", text: "Send a photo." }] },
    },
    projects: [
      { slug: "dha-entrance", title: "DHA entrance door", cover: photo, categories: ["doors", "not-a-collection"] },
      { slug: "no-cover", title: "Missing cover" },
    ],
    media: { "https://cms.example.com/wp-content/uploads/hero.jpg": "/cms-media/abc-hero.jpg" },
  },
}));

const { PAGE_DEFAULTS, pageContent, titleLines } = await import("@/data/pages");
const { getProjects } = await import("@/lib/projects");

describe("site pages from WordPress", () => {
  it("uses WordPress values where filled and the site's defaults elsewhere", () => {
    const home = pageContent("home");
    expect(titleLines(home.heroTitle)).toEqual(["Made", "by hand."]);
    expect(home.heroPhoto.src).toBe(photo.src);
    expect(home.productsLine).toBe(PAGE_DEFAULTS.home.productsLine); // blank → default
    expect(home.aboutPhoto.status).toBeDefined(); // default photo resolved from the media registry
    expect(pageContent("contact").steps).toEqual([{ title: "Only one step", text: "Send a photo." }]);
    expect(pageContent("process").steps).toHaveLength(6);
  });

  it("lists only projects with a cover and keeps only known collections", () => {
    const projects = getProjects();
    expect(projects.map((p) => p.slug)).toEqual(["dha-entrance"]);
    expect(projects[0]!.categories).toEqual(["doors"]);
  });
});
