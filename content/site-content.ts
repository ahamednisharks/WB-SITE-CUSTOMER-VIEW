/**
 * Single source of truth for all copy, business facts, and structured data
 * inputs. Everything on this page is DRAFT pending the bakery owner's review.
 *
 * ============================================================
 * BEFORE LAUNCH — fields the owner must confirm or supply:
 * ============================================================
 *  1. business.phones                                (both numbers are 11 digits
 *     as supplied — confirm the correct 10-digit numbers)
 *  2. business.whatsappE164                          (set to the first shop
 *     number — confirm the correct 10-digit number)
 *  3. business.hours                                 (DONE — Everyday 10 AM - 9 PM)
 *  4. business.facebookUrl                           (confirm the link opens the page)
 *  5. business.instagramUrl                          (confirm exact URL)
 *  6. business.geo / business.googleMaps             (DONE — exact pin from the
 *     shop's Google Maps listing)
 *  7. stats                                         (empty — add only real,
 *     verifiable numbers; leave empty to keep the stats strip hidden)
 *  8. hero.headline / hero.subhead                   (draft copy for approval)
 *  9. seo.siteUrl                                    (placeholder domain —
 *     set to the real production URL before launch)
 * 10. public/images/*                                (most images are stock
 *     placeholders, not the bakery's own photos — several carry visible
 *     watermarks (Pngtree, Vecteezy) and one shows a different company's
 *     packaged product; replace all of these with the owner's own photos
 *     before launch, including the 7 cake photos currently wired in, which
 *     are unwatermarked but still of unverified license/origin)
 * ============================================================
 */

export const business = {
  name: "The Wonder Bakery",
  logo: "/images/WB-logo.jpg",
  positioning: "Cakes, sweets & the daily cup — baked in Kadayanallur.",
  addressLine: "Main Bazaar Road, Opp. Aysha Clinic, Parasurama Puram",
  locality: "Kadayanallur",
  region: "Tamil Nadu",
  postalCode: "627751",
  country: "IN",
  countryName: "India",

  // Owner-supplied numbers, entered exactly as given. NOTE: both have 11
  // digits, but Indian mobile numbers are 10 — confirm with the owner before
  // launch, or the tel: links will not connect.
  phones: [
    { display: "74181917116", e164: "+9174181917116" },
    { display: "83434646461", e164: "+9183434646461" },
  ],

  // WhatsApp number in wa.me form: country code then number, digits only (no
  // "+", spaces or dashes). Set to the first shop number above. Like both
  // phone numbers it has 11 digits where Indian mobiles have 10 — confirm the
  // correct digits before launch, or the wa.me link will not open a chat.
  whatsappE164: "9174181917116",
  whatsappMessage: "Hi! I'd like to order from The Wonder Bakery.",

  // Owner-confirmed. `days`/`time` are the display text; `dayOfWeek`/`opens`/
  // `closes` are the same hours in schema.org form (day names, 24h "HH:MM")
  // for the LocalBusiness structured data.
  hours: [
    {
      days: "Everyday",
      time: "10 AM - 9 PM",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "10:00",
      closes: "21:00",
    },
  ],

  instagramHandle: "@the_wonder_bakery",
  instagramUrl: "https://www.instagram.com/the_wonder_bakery/",

  // Owner-supplied. Facebook "people" URLs normally end in a numeric page ID
  // (…/The-Wonder-Bakery-Kadayanallur/<id>/) — confirm this opens the page.
  facebookUrl: "https://www.facebook.com/people/The-Wonder-Bakery-Kadayanallur/",

  // Exact shop location, from the owner's Google Maps link.
  geo: {
    lat: 9.0813794,
    lng: 77.350962,
  },

  // The shop's Google Maps listing. `featureId` is Google's ID for the listing
  // (it pins and labels the shop in the embedded map); the cid in `listingUrl`
  // is the same ID in decimal and opens the listing with reviews and photos.
  googleMaps: {
    featureId: "0x3b0685d343438c3f:0xd0278b36430d88a4",
    listingUrl: "https://maps.google.com/?cid=14999110149150181540",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=9.0813794,77.350962",
  },
} as const;

export const seo = {
  siteUrl: "https://thewonderbakery.example", // PLACEHOLDER — set real domain before launch
  title: "The Wonder Bakery — Kadayanallur",
  description:
    "Cakes, sweets, kaaram, tea, coffee, ice cream & shawarma from The Wonder Bakery in Kadayanallur, Tamil Nadu. Order for pickup or stop by Main Bazaar Road, opposite Aysha Clinic, Parasurama Puram.",
  ogImageAlt: "The Wonder Bakery — Kadayanallur",
} as const;

export const hero = {
  bannerVideo: "/images/WB_Video_1.mp4",
  eyebrow: "The Wonder Bakery · Kadayanallur",
  // DRAFT — pending owner approval
  headline: ["Baked the way", "Kadayanallur remembers it."],
  // DRAFT — pending owner approval
  subhead:
    "Cakes, sweets, kaaram, tea, coffee, ice cream and shawarma — made fresh, every day, around the corner from Aysha Clinic.",
  primaryCta: { label: "See today's menu", href: "#showcase" },
  secondaryCta: { label: "Order on WhatsApp", href: "#visit" },
} as const;

// Owner-supplied offer, shown as the banner at the very top of the page and as
// the animated offer card below the hero. Keep `categoryId` pointing at the
// menu category the offer applies to, and `days` in step with `schedule`.
export const offer = {
  badge: "Weekend Offer",
  item: "Shawarma",
  price: "₹20",
  schedule: "Every Saturday & Sunday",
  scheduleShort: "Sat & Sun",
  days: ["Sat", "Sun"],
  condition: "Only for our Instagram followers",
  ctaLabel: "Follow",
  categoryId: "shawarma",
} as const;

// Owner-supplied special price, shown as the badge in the top-right corner of
// the top banner (the regular Tea price stays in the menu).
export const studentOffer = {
  item: "Tea",
  price: "₹7",
  audience: "School students",
} as const;

export type MenuItem = {
  id: string;
  name: string;
  price?: string;
  image?: string;
};

export type ShowcaseItem = {
  id: string;
  number: string;
  title: string;
  description: string;
  priceNote?: string;
  items?: MenuItem[];
  icon: "cake" | "snack" | "cup" | "ice-cream" | "wrap";
  /** Small seal pinned to the card's top-left corner; `label` is the alt text. */
  badge?: { image: string; label: string };
};

// DRAFT descriptions — pending owner review for accuracy and pricing.
export const showcaseItems: ShowcaseItem[] = [
  {
    id: "cakes",
    number: "01",
    title: "Cakes",
    description: "Celebration and everyday cakes, made to order.",
    icon: "cake",
    items: [
      // A 640px square copy of WhiteForestCake.png (75 KB vs 2 MB), padded so the
      // square card doesn't crop the cake's sides.
      { id: "white-forest", name: "White Forest", price: "₹650", image: "/images/white-forest-cake.webp" },
      // No photo yet — the supplied file had a visible stock-site watermark.
      { id: "red-velvet", name: "Red Velvet", price: "₹700", image: "/images/redVelvat.png" },
      // No photo yet — the supplied file has a checkerboard pattern baked into
      // the pixels (not real transparency) that shows as a visible glitch.
      { id: "black-forest", name: "Black Forest", price: "₹600" },
      { id: "butterscotch", name: "Butterscotch", price: "₹380", image: "/images/butterscotch.jpeg" },
      // Owner-supplied whole-cake photo (was vennila_Cake.jpeg). It carries a faint
      // tiled Pngtree watermark — replace with the bakery's own photo before launch.
      // The earlier clean slice photo is still at /images/vanilla.jpeg.
      { id: "vanilla", name: "Vanilla", price: "₹360", image: "/images/vanilla-cake.jpeg" },
      // Owner-supplied whole-cake photo (was strawberry_cake.jpeg). A very faint
      // tiled stock-site watermark sits in its white background (only visible with
      // the contrast boosted) — replace with the bakery's own photo before launch.
      // The earlier slice photo is still at /images/strawberry.jpeg.
      { id: "strawberry", name: "Strawberry", price: "₹360", image: "/images/strawberry-cake.jpeg" },
      { id: "plain-cake", name: "Plain Cake", price: "₹10/pc", image: "/images/plain-cake.jpeg" },
      // No photo yet — the supplied file had a visible stock-site watermark.
      { id: "pudding-cake", name: "Pudding Cake", price: "₹10/pc" },
      { id: "fruit-cake", name: "Fruit Cake", price: "₹12/pc", image: "/images/fruit-cake.png" },
      // No photo yet — the supplied file showed a different company's packaged product.
      { id: "plum-cake", name: "Plum Cake", price: "₹15/pc" },
    ],
  },
  {
    id: "sweets",
    number: "02",
    title: "Sweets & Kaaram",
    description: "Traditional sweets and spiced snacks, done the classic way.",
    icon: "snack",
    // Owner-supplied seal (halalTag.png) with its checkerboard background made transparent.
    badge: { image: "/images/halal-tag.png", label: "Halal" },
    items: [
      { id: "egg-puffs", name: "Egg Puffs", price: "₹15", image: "/images/egg-puffs.jpeg" },
      { id: "veg-puffs", name: "Veg Puffs", price: "₹15", image: "/images/veg-puffs.jpeg" },
      // Owner-supplied (was ChickenSamosa.jpeg).
      { id: "chicken-samosa", name: "Chicken Samosa", price: "₹15", image: "/images/chicken-samosa.jpeg" },
      { id: "egg-sandwich", name: "Egg Sandwich", price: "₹20", image: "/images/egg-sandwich.jpeg" },
      { id: "chicken-sandwich", name: "Chicken Sandwich", price: "₹20", image: "/images/chicken-sandwich.jpeg" },
      { id: "mini-pizza", name: "Mini Pizza", price: "₹20", image: "/images/mini-pizza.jpeg" },
      { id: "chicken-roll", name: "Chicken Roll", price: "₹20", image: "/images/chicken-roll.jpeg" },
    ],
  },
  {
    id: "tea-coffee",
    number: "03",
    title: "Tea & Coffee",
    description: "The daily cup and the rest of the drinks counter — hot, strong, and ready when you are.",
    icon: "cup",
    items: [
      // Cleaned copy of the owner-supplied MasalaTea.jpeg: the grey checkerboard
      // baked into its background was flattened to white so it blends into the card.
      { id: "tea", name: "Tea (Masala Chai)", price: "₹10", image: "/images/masala-tea.jpeg" },
      // No photo yet — the supplied file has a baked-in checkerboard artifact.
      { id: "ginger-tea", name: "Ginger Tea", price: "₹10" },
      { id: "lemon-tea", name: "Lemon Tea", price: "₹10", image: "/images/lemon-tea.jpeg" },
      { id: "green-tea", name: "Green Tea", price: "₹10", image: "/images/green-tea.jpeg" },
      { id: "coffee", name: "Coffee", price: "₹10" },
      // No photo yet — the supplied file shows the Nescafé trademark/logo.
      { id: "coffee-nescafe", name: "Coffee (Nescafe)", price: "₹10" },
      { id: "sukku-coffee", name: "Sukku Coffee", price: "₹10" },
      { id: "karupatti-coffee", name: "Karupatti Coffee", price: "₹15" },
      { id: "badam-milk", name: "Badam Milk", price: "₹15", image: "/images/badam-milk.jpeg" },
      { id: "boost", name: "Boost", price: "₹15" },
      { id: "horlicks", name: "Horlicks", price: "₹15", image: "http://googleusercontent.com/image_collection/image_retrieval/9886407872140587037" },
    ],
  },
  {
    id: "ice-cream",
    number: "04",
    title: "Ice Cream",
    description: "Cool treats for the Kadayanallur afternoon heat.",
    icon: "ice-cream",
  },
  {
    id: "shawarma",
    number: "05",
    title: "Shawarma",
    description: "The quick-eats side of the menu, wrapped fresh to order.",
    icon: "wrap",
  },
];

// Owner-supplied clip shown beside the "few favourites" picks. The poster is a
// still frame from the video, shown until the video loads.
export const favouritesVideo = {
  src: "/images/WB-cookies.mp4",
  poster: "/images/WB-cookies-poster.jpg",
  caption: "Fresh from the oven",
} as const;

// Owner-supplied "making of" clip that plays behind the four feature highlights
// (Fresh Ingredients, Wide Variety, …). The poster is a still frame from it.
export const featureVideo = {
  src: "/images/MakingVideo.mp4",
  poster: "/images/MakingVideo-poster.jpg",
} as const;

// Hand-picked, not sales-ranked — do not add prices, ratings, or "bestseller"
// counts here without a real source.
export type MenuHighlight = { id: string; name: string; categoryId: string };

export const menuHighlights: MenuHighlight[] = [
  { id: "red-velvet", name: "Red Velvet", categoryId: "cakes" },
  { id: "white-forest", name: "White Forest", categoryId: "cakes" },
  { id: "egg-puffs", name: "Egg Puffs", categoryId: "sweets" },
  { id: "chicken-roll", name: "Chicken Roll", categoryId: "sweets" },
  { id: "karupatti-coffee", name: "Karupatti Coffee", categoryId: "tea-coffee" },
  { id: "badam-milk", name: "Badam Milk", categoryId: "tea-coffee" },
];

export type FeatureHighlight = {
  id: string;
  icon: "wheat" | "grid" | "gift" | "heart";
  label: string;
  line: string;
};

// No "Fast Delivery" entry — unverified operational claim.
export const featureHighlights: FeatureHighlight[] = [
  { id: "ingredients", icon: "wheat", label: "Fresh Ingredients", line: "Nothing pre-mixed, nothing sitting around." },
  { id: "variety", icon: "grid", label: "Wide Variety", line: "Cakes, sweets, kaaram, tea, coffee and more, under one roof." },
  { id: "custom", icon: "gift", label: "Custom Orders", line: "Tell us the occasion — we'll bake for it." },
  { id: "care", icon: "heart", label: "Made with Love", line: "Family-run, and it shows in the details." },
];

export type Occasion = {
  id: string;
  icon: "birthday" | "rings" | "heart" | "briefcase" | "sparkle";
  label: string;
};

export const occasions: Occasion[] = [
  { id: "birthday", icon: "birthday", label: "Birthday" },
  { id: "wedding", icon: "rings", label: "Wedding" },
  { id: "anniversary", icon: "heart", label: "Anniversary" },
  { id: "corporate", icon: "briefcase", label: "Corporate" },
  { id: "any", icon: "sparkle", label: "Any Occasion" },
];

export const customCakeCta = {
  eyebrow: "Custom Orders",
  heading: "Got an occasion in mind?",
  // DRAFT — pending owner approval
  body: "Tell us the date, the flavour, and the vibe — we'll take it from there.",
  ctaLabel: "Order on WhatsApp",
} as const;

// DRAFT — pending owner approval. No years/customer-count numbers — same rule
// as `stats` below: no unverified figures until the owner confirms them.
export const story = {
  eyebrow: "Our Story",
  heading: "A family kitchen that grew into a neighbourhood bakery.",
  body: "The Wonder Bakery started as a small kitchen in Kadayanallur and has stayed close to that idea: bake it fresh, keep it simple, and treat every order like it's for family.",
} as const;

export const instagramCta = {
  eyebrow: "Follow Along",
  heading: "More from the bakery, on Instagram.",
  ctaLabel: "Follow on Instagram",
} as const;

export type CraftStep = {
  id: string;
  number: string;
  title: string;
  line: string;
};

export const craftSteps: CraftStep[] = [
  { id: "mixing", number: "01", title: "Mixing", line: "It starts with good flour and no shortcuts." },
  { id: "baking", number: "02", title: "Baking", line: "Low, slow, and watched the whole way." },
  { id: "decorating", number: "03", title: "Decorating", line: "Piped, layered, finished by hand." },
  { id: "boxing", number: "04", title: "Boxing", line: "Boxed warm and handed over with care." },
];

export type Stat = { id: string; label: string; value: number; suffix?: string };

// Intentionally empty — do not fabricate numbers. Populate only with figures
// confirmed by the owner (e.g. years open, items baked daily); the stats
// strip stays hidden until this has real entries.
export const stats: Stat[] = [];

export const footer = {
  positioning: "Cakes, sweets & the daily cup — baked in Kadayanallur.",
  closingCta: "Come say hello.",
} as const;
