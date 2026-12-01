import type { Metadata, Viewport } from "next";
import { loadCms } from "@/lib/cms-runtime";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { EnquiryProvider } from "@/components/enquiry/EnquiryProvider";
import { FloatingWhatsApp } from "@/components/enquiry/FloatingWhatsApp";
import { MotionOrchestrator } from "@/components/motion/MotionOrchestrator";
import { JsonLd } from "@/components/ui/JsonLd";
import { business, seoDefaults, siteUrl } from "@/config/site";
import { motionBootScript } from "@/lib/gsap";
import { organizationSchema } from "@/lib/seo";
import { serviceHref, servicesNav } from "@/config/navigation";
import { getCategory } from "@/lib/catalogue";
import { resolveMedia } from "@/data/assets";

/** Products menu data, resolved here (server) so the header's client bundle stays free of catalogue data. */
const menuServices = servicesNav.map((s) => {
  const c = getCategory(s.slug);
  return { slug: s.slug, label: s.label, href: serviceHref(s.slug), image: c ? resolveMedia(c.hero) : null };
});

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: seoDefaults.defaultTitle, template: seoDefaults.titleTemplate },
  description: seoDefaults.description,
  applicationName: business.name,
  openGraph: { siteName: business.name, locale: "en_GB", type: "website" },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#171716",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await loadCms();
  return (
    <html lang="en-GB" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootScript }} />
      </head>
      <body>
        <a href="#main" className="eyebrow fixed left-4 top-4 z-[60] -translate-y-24 bg-ink px-5 py-3 text-bone transition-transform focus:translate-y-0">
          Skip to content
        </a>
        <EnquiryProvider>
          <Header services={menuServices} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <FloatingWhatsApp />
        </EnquiryProvider>
        <MotionOrchestrator />
        <JsonLd data={organizationSchema()} />
      </body>
    </html>
  );
}
