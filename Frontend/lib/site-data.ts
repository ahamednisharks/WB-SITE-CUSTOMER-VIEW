/**
 * The menu and offers, read from the backend's database through its API.
 * Server Components only: runs during `next build` for the exported site, and
 * on each request under `next dev`.
 */

import { formatPrice } from "@/lib/price";

export type MenuItem = {
  id: string;
  name: string;
  /** Ready to display, e.g. "₹650" or "₹10/pc". */
  price?: string;
  /** The price in rupees, for adding up the cart. */
  amount?: number;
  image?: string;
};

export type MenuCategory = {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: "cake" | "snack" | "cup" | "ice-cream" | "wrap";
  /** Small seal pinned to the card's top-left corner; `label` is the alt text. */
  badge?: { image: string; label: string };
  items: MenuItem[];
};

export type Offer = {
  badge: string;
  item: string;
  price: string;
  schedule: string;
  scheduleShort: string;
  days: string[];
  condition: string;
  ctaLabel: string;
  categoryId: string | null;
};

export type StudentOffer = { item: string; price: string; audience: string };

export type SiteData = {
  categories: MenuCategory[];
  highlights: MenuItem[];
  /** null when no offer is active, which hides the offer from the page. */
  offer: Offer | null;
  studentOffer: StudentOffer | null;
};

type ApiItem = { id: string; name: string; price: number | null; unit: string | null; image: string | null };

type ApiSite = {
  categories: (Omit<MenuCategory, "number" | "badge" | "items"> & {
    badge: MenuCategory["badge"] | null;
    items: ApiItem[];
  })[];
  highlights: ApiItem[];
  mainOffer: (Omit<Offer, "price"> & { price: number }) | null;
  studentOffer: (Omit<StudentOffer, "price"> & { price: number }) | null;
};

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/** Photos uploaded in the admin panel are served by the API; the rest are in this site's public folder. */
const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL ?? API_URL;
const imageUrl = (image: string) => (image.startsWith("/uploads/") ? PUBLIC_API_URL + image : image);

function toItem(item: ApiItem): MenuItem {
  return {
    id: item.id,
    name: item.name,
    price: item.price === null ? undefined : formatPrice(item.price, item.unit),
    amount: item.price ?? undefined,
    image: item.image ? imageUrl(item.image) : undefined,
  };
}

/**
 * Throws if the API can't be reached: a failed build keeps the previous site
 * live, which is better than publishing one with an empty menu.
 */
export async function getSiteData(): Promise<SiteData> {
  const url = `${API_URL}/api/site`;
  let response: Response;
  try {
    // Without no-store, Next keeps the response in .next/cache and later builds reuse the old menu.
    response = await fetch(url, { cache: "no-store" });
  } catch (cause) {
    throw new Error(`Could not reach the bakery API at ${url}. Is the backend running?`, { cause });
  }
  if (!response.ok) throw new Error(`The bakery API at ${url} answered ${response.status}.`);

  const data = (await response.json()) as ApiSite;
  return {
    categories: data.categories.map((category, index) => ({
      ...category,
      number: String(index + 1).padStart(2, "0"),
      badge: category.badge ?? undefined,
      items: category.items.map(toItem),
    })),
    highlights: data.highlights.map(toItem),
    offer: data.mainOffer && { ...data.mainOffer, price: formatPrice(data.mainOffer.price) },
    studentOffer: data.studentOffer && { ...data.studentOffer, price: formatPrice(data.studentOffer.price) },
  };
}
