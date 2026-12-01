import type { NextConfig } from "next";

/** Photos uploaded in WordPress after the last build load from WordPress itself (instant publishing). */
const wordpress = (() => {
  try {
    return process.env.WORDPRESS_API_URL ? new URL(process.env.WORDPRESS_API_URL) : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // NEXT_DIST_DIR lets a production build run alongside `next dev` without clobbering `.next`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536, 1920],
    remotePatterns: wordpress
      ? [{ protocol: wordpress.protocol.replace(":", "") as "http" | "https", hostname: wordpress.hostname, ...(wordpress.port ? { port: wordpress.port } : {}), pathname: `${wordpress.pathname.replace(/\/+$/, "")}/wp-content/uploads/**` }]
      : [],
  },
  poweredByHeader: false,
  // Routes retired in the 2026 redesign (nine collections; sample projects removed).
  async redirects() {
    const to = (source: string, destination: string) => ({ source, destination, permanent: true });
    return [
      to("/collections/kitchens", "/collections/kitchen-cabinets"),
      to("/collections/bedroom", "/collections/beds"),
      to("/collections/living", "/collections"),
      to("/collections/interiors", "/collections"),
      to("/products/melamine-door", "/collections/doors"),
      to("/products/laminated-door", "/collections/doors"),
      to("/products/tv-cabinet-media-wall", "/products/lcd-cabinet"),
      to("/products/custom-furniture-commission", "/collections"),
      to("/products/decorative-wall-installation", "/collections"),
      to("/products/interior-woodwork", "/collections"),
      // The sample projects of the first build. Real projects now live at /projects/<slug> (WordPress).
      ...["sample-bedroom-suite", "sample-entrance-hallway", "sample-family-kitchen", "sample-living-media-wall"].map((s) => to(`/projects/${s}`, "/projects")),
      // The menu calls the catalogue "Products"; its index lives at /collections.
      { source: "/products", destination: "/collections", permanent: false },
    ];
  },
};

export default nextConfig;
