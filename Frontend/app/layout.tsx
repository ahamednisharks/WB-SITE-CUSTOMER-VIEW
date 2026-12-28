import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { IntroSplash } from "@/components/layout/IntroSplash";
import { OfferBanner } from "@/components/layout/OfferBanner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { DraftBadge } from "@/components/layout/DraftBadge";
import { WhatsAppFloatButton } from "@/components/ui/WhatsAppFloatButton";
import { FestiveEffects } from "@/components/visual/FestiveEffects";
import { business, seo } from "@/content/site-content";
import { themeName } from "@/content/theme";
import { buildLocalBusinessSchema } from "@/lib/schema";
import { getSiteData } from "@/lib/site-data";

const poppins = Poppins({
  variable: "--font-poppins",
  // latin-ext carries the ₹ sign
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

// The static export needs this because the menu fetch (lib/site-data.ts) is uncached.
export const dynamic = "force-static";

export const metadata: Metadata = {
  metadataBase: new URL(seo.siteUrl),
  title: {
    default: seo.title,
    template: `%s — ${business.name}`,
  },
  description: seo.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: seo.siteUrl,
    siteName: business.name,
    locale: "en_IN",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: seo.ogImageAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    images: ["/opengraph-image"],
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const schema = buildLocalBusinessSchema();
  const { categories } = await getSiteData();

  return (
    <html lang="en-IN" data-theme={themeName} className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full bg-linen text-ink">
        <IntroSplash />
        <Script
          id="local-business-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <OfferBanner />
        <SiteHeader menuItems={categories.flatMap((category) => category.items)} />
        {children}
        <FestiveEffects />
        <WhatsAppFloatButton />
        <DraftBadge />
      </body>
    </html>
  );
}
