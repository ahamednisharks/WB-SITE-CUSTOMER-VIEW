import { business, seo } from "@/content/site-content";

/**
 * Builds LocalBusiness/Bakery JSON-LD from the content file. Fields that
 * haven't been confirmed by the owner yet (phone, hours) are omitted rather
 * than filled with placeholder values, since fabricated structured data can
 * actively mislead search engines and customers.
 */
export function buildLocalBusinessSchema() {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["Bakery", "LocalBusiness"],
    name: business.name,
    description: seo.description,
    url: seo.siteUrl,
    logo: new URL(business.logo, seo.siteUrl).toString(),
    address: {
      "@type": "PostalAddress",
      streetAddress: business.addressLine,
      addressLocality: business.locality,
      addressRegion: business.region,
      postalCode: business.postalCode,
      addressCountry: business.country,
    },
    hasMap: business.googleMaps.listingUrl,
    geo: {
      "@type": "GeoCoordinates",
      latitude: business.geo.lat,
      longitude: business.geo.lng,
    },
    sameAs: [business.instagramUrl, business.facebookUrl].filter(Boolean),
  };

  if (business.phones.length > 0) {
    schema.telephone = business.phones.map((phone) => phone.e164);
  }

  if (business.hours.length > 0) {
    schema.openingHoursSpecification = business.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.time.split("-")[0]?.trim(),
      closes: h.time.split("-")[1]?.trim(),
    }));
  }

  return schema;
}
