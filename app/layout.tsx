import type { Metadata } from "next";
import { Playfair_Display, Work_Sans } from "next/font/google";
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

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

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

export default function RootLayout({ children }: LayoutProps<"/">) {
  const schema = buildLocalBusinessSchema();

  return (
    <html lang="en-IN" data-theme={themeName} className={`${playfair.variable} ${workSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-linen text-ink">
        <IntroSplash />
        <Script
          id="local-business-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
        <OfferBanner />
        <SiteHeader />
        {children}
        <FestiveEffects />
        <WhatsAppFloatButton />
        <DraftBadge />
      </body>
    </html>
  );
}
