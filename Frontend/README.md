# The Wonder Bakery — website

A clean, static marketing site for The Wonder Bakery (Kadayanallur, Tamil Nadu). Next.js App Router, statically exported — no client-side 3D, no scroll-hijacking, just fast static HTML with a few tasteful reveal-on-scroll fades that respect `prefers-reduced-motion`.

## Status

**This is a draft build.** All copy, contact details, and hours in [`content/site-content.ts`](content/site-content.ts) are placeholders pending the owner's review — see the checklist at the top of that file and the "Before launch" list below. The site carries a small dismissible "draft" badge for the same reason.

## Getting started

The menu, prices and offers come from the API in `../Backend`, so start that first (see its README). To use an API at another address, set `API_URL`; the default is `http://localhost:4000`.

```bash
npm install
npm run dev       # http://localhost:3000
npm run build      # static export to ./out
npm run lint
```

## Sign-in

Customers can sign in with Google through Firebase. Placing an order from the cart needs it: the customer must save their name, phone number and a delivery address (area, address, landmark) before ordering. The order is saved in the backend, where the admin panel lists it, and then opens in WhatsApp. They can save several addresses, with one as the default. Their profile is at `/profile`, with pages for their details, addresses and order history. Copy `.env.example` to `.env.local` and fill in the Firebase web config; without it the account button is hidden and the cart opens WhatsApp directly, with no customer details. The backend needs the same project ID in its `FIREBASE_PROJECT_ID`.

## Deploying to Netlify

`netlify.toml` (in the repository root) is already configured: base directory `Frontend`, build command `npm run build`, publish directory `out`. Connect the repository in Netlify (or run `netlify deploy`) — no server runtime or plugin is needed since the site is a static export.

The build reads the menu from the API, so set `API_URL` in Netlify's environment variables to the hosted backend's public address. If the API can't be reached, the build fails and the previous version stays live.

## Design system

Design tokens live in [`app/globals.css`](app/globals.css) (Tailwind v4's CSS-native `@theme`, no separate config file): a warm linen/ivory palette (`--color-linen`, `--color-linen-deep`, `--color-ivory`), ink text tones (`--color-ink`, `--color-ink-dim`, `--color-ink-faint`), an amber accent (`--color-amber`, `--color-amber-deep`), and a dark espresso tone used for the footer/draft badge. All type is Poppins, loaded via `next/font` in `app/layout.tsx`.

Every section renders real semantic HTML (headings, menu text, address, hours) with no render-tier branching. The only motion is `components/ui/RevealOnScroll.tsx` (an opacity/translate fade on viewport entry), a slow photo crossfade in the hero, and the looping banner video (`components/visual/VideoBanner.tsx`, file set by `hero.bannerVideo`) — all skip straight to their final state (the video stays paused on its first frame) under `prefers-reduced-motion`.

## Before launch — owner checklist

- [ ] Confirm phone numbers (`business.phones`) — both were supplied with 11 digits, Indian mobiles have 10
- [ ] Confirm the WhatsApp number (`business.whatsappE164`) — set to the first shop number, which also needs its 10 digits confirmed
- [x] Business hours (`business.hours`) — Everyday 10 AM - 9 PM
- [ ] Confirm the Facebook URL (`business.facebookUrl`) opens the page — it has no trailing numeric ID
- [ ] Confirm Instagram URL (`business.instagramUrl`) still matches
- [x] Exact Google Maps pin — set in `business.geo` / `business.googleMaps` from the shop's listing
- [ ] Any real stats to show (years open, items baked/day) — add to the `stats` array, or leave empty to keep that strip hidden
- [ ] Sign off on the hero headline/subhead and menu-highlight copy (all marked draft)
- [ ] Set `seo.siteUrl` to the real production domain
- [ ] Confirm NAP (name/address/phone) matches Justdial, Instagram, Facebook, and Google Business Profile exactly
