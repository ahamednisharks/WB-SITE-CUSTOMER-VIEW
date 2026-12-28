"use client";

import { useState, type CSSProperties } from "react";
import { QuantityControl } from "@/components/cart/QuantityControl";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { CakeIcon, ChevronDownIcon, CupIcon, IceCreamIcon, SnackIcon, WrapIcon } from "@/components/ui/icons";
import { themeName, type ThemeName } from "@/content/theme";
import type { MenuCategory, Offer } from "@/lib/site-data";

const ICONS: Record<MenuCategory["icon"], typeof CakeIcon> = {
  cake: CakeIcon,
  snack: SnackIcon,
  cup: CupIcon,
  "ice-cream": IceCreamIcon,
  wrap: WrapIcon,
};

type Accent = { from: string; to: string };

// Each category gets its own gradient, used for the icon badge, hover/open
// border, accent bar, price chips and glow. Kept light enough that the dark
// icon/text laid over it stays readable. One set per theme (content/theme.ts).
const THEME_ACCENTS: Record<ThemeName, Record<string, Accent>> = {
  normal: {
    cakes: { from: "#f9b8c8", to: "#ef7f8e" },
    sweets: { from: "#f7d06a", to: "#f29a3d" },
    "tea-coffee": { from: "#efc08e", to: "#c98657" },
    "ice-cream": { from: "#f9c9dc", to: "#c4b0f0" },
    shawarma: { from: "#f7b05c", to: "#ee6a55" },
  },
  "new-year": {
    cakes: { from: "#d9d4f7", to: "#9d95e6" },
    sweets: { from: "#f5e2a8", to: "#e0b95a" },
    "tea-coffee": { from: "#e6dcc8", to: "#b6a07a" },
    "ice-cream": { from: "#cfe0f7", to: "#8fb0e8" },
    shawarma: { from: "#f3d49a", to: "#d9a441" },
  },
  eid: {
    cakes: { from: "#f3e3a8", to: "#d9b45a" },
    sweets: { from: "#bfe6cf", to: "#5fb88c" },
    "tea-coffee": { from: "#e8d8b0", to: "#b99a5e" },
    "ice-cream": { from: "#c9ecde", to: "#8fd0c0" },
    shawarma: { from: "#f0d48a", to: "#c9953a" },
  },
};
const DEFAULT_ACCENTS: Record<ThemeName, Accent> = {
  normal: { from: "#f7c95c", to: "#ee6a55" },
  "new-year": { from: "#f5e2a8", to: "#d9a441" },
  eid: { from: "#f6dc8a", to: "#cf9a3c" },
};
// Each theme's --color-ivory (globals.css) as [r, g, b], for tint().
const IVORY: Record<ThemeName, number[]> = {
  normal: [255, 253, 248],
  "new-year": [253, 253, 255],
  eid: [252, 253, 249],
};

const ACCENTS = THEME_ACCENTS[themeName];
const DEFAULT_ACCENT = DEFAULT_ACCENTS[themeName];

/** Mixes a #rrggbb colour into the page's ivory: amount 1 = the colour itself, 0 = plain ivory. */
function tint(hex: string, amount: number) {
  const ivory = IVORY[themeName];
  const n = parseInt(hex.slice(1), 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return `rgb(${rgb.map((c, i) => Math.round(c * amount + ivory[i] * (1 - amount))).join(" ")})`;
}

const PREVIEW_COUNT = 3;

/**
 * The menu, one animated card per category. Clicking a card opens its item
 * list (one open at a time); clicking it again closes it. Categories with no
 * items yet render as a non-interactive card.
 */
export function MenuAccordion({ categories, offer }: { categories: MenuCategory[]; offer: Offer | null }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mt-14 flex flex-col gap-5">
      {categories.map((category, index) => {
        const Icon = ICONS[category.icon];
        const { items } = category;
        const expandable = items.length > 0;
        const open = expandable && openId === category.id;
        const triggerId = `menu-${category.id}-trigger`;
        const panelId = `menu-${category.id}-panel`;
        const accent = ACCENTS[category.id] ?? DEFAULT_ACCENT;
        const previews = items.filter((item) => item.image).slice(0, PREVIEW_COUNT);
        // extra left padding keeps the header clear of the seal pinned to the card's top-left corner
        const headPad = category.badge ? "p-5 pl-[3.75rem] sm:p-6 sm:pl-[4.25rem]" : "p-5 sm:p-6";
        const accentStyle = {
          "--accent": `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
          "--glow": `${accent.to}66`,
          // item-card fill, the open category's background, and the faint wash on a closed one
          "--soft": `linear-gradient(150deg, ${tint(accent.from, 0.62)}, ${tint(accent.to, 0.62)})`,
          "--wash": `linear-gradient(160deg, ${tint(accent.from, 0.3)}, ${tint(accent.to, 0.22)})`,
          "--wash-soft": `linear-gradient(100deg, ${tint(accent.from, 0)} 55%, ${tint(accent.to, 0.2)})`,
        } as CSSProperties;

        const heading = (
          <>
            <span
              className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[image:var(--accent)] text-espresso shadow-[0_12px_22px_-12px_var(--glow)] transition-transform duration-500 sm:h-14 sm:w-14 ${
                expandable ? "group-hover/head:-rotate-6 group-hover/head:scale-110" : ""
              }`}
            >
              <Icon className="h-6 w-6 group-hover/head:animate-wiggle sm:h-7 sm:w-7" />
              <span
                aria-hidden="true"
                className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-ink px-1 font-body text-[10px] font-semibold text-linen shadow-md"
              >
                {category.number}
              </span>
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="block font-display text-2xl text-ink sm:text-3xl">{category.title}</span>
              <span className="mt-1 block max-w-lg font-body text-sm font-normal leading-relaxed text-ink-dim">
                {category.description}
              </span>
            </span>
          </>
        );

        return (
          <RevealOnScroll key={category.id} delayMs={index * 60}>
            {/* p-px + gradient layer = a 1px border that turns into the category gradient on hover/open */}
            <div
              style={accentStyle}
              className={`group relative rounded-3xl bg-ink-faint p-px transition-[translate,box-shadow] duration-500 ${
                open
                  ? "shadow-[0_34px_64px_-34px_var(--glow)]"
                  : expandable
                    ? "shadow-[0_22px_40px_-34px_rgb(var(--rgb-ink)/0.35)] hover:-translate-y-1 hover:shadow-[0_34px_64px_-34px_var(--glow)]"
                    : "shadow-[0_22px_40px_-34px_rgb(var(--rgb-ink)/0.25)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-3xl bg-[image:var(--accent)] transition-opacity duration-500 ${
                  open ? "opacity-100" : expandable ? "opacity-0 group-hover:opacity-100" : "opacity-0"
                }`}
              />

              <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-[image:var(--wash-soft)]">
                {/* fades in over the faint closed-state wash when the category opens */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-[image:var(--wash)] transition-opacity duration-700 ${
                    open ? "opacity-100" : "opacity-0"
                  }`}
                />

                {expandable ? (
                  <h3 className="relative">
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : category.id)}
                      className={`group/head relative flex w-full items-center gap-4 overflow-hidden ${headPad} text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-clay sm:gap-5`}
                    >
                      {/* one-off light sweep on hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 group-hover/head:animate-shine"
                      />
                      {heading}

                      <span className="relative flex shrink-0 items-center gap-3 sm:gap-4">
                        {previews.length > 0 && (
                          <span
                            className={`hidden items-center transition-[opacity,translate] duration-500 sm:flex ${
                              open ? "pointer-events-none -translate-x-3 opacity-0" : "opacity-100"
                            }`}
                          >
                            {previews.map((item, i) => (
                              // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                              <img
                                key={item.id}
                                src={item.image}
                                alt=""
                                loading="lazy"
                                className={`h-11 w-11 rounded-full border-2 border-ivory bg-linen object-cover shadow-md transition-[margin] duration-500 ${
                                  i > 0 ? "-ml-4 group-hover/head:-ml-2" : ""
                                }`}
                              />
                            ))}
                          </span>
                        )}
                        <span className="hidden rounded-full bg-[image:var(--accent)] px-3 py-1 font-body text-xs font-semibold text-espresso/80 md:inline">
                          {items.length} {items.length === 1 ? "item" : "items"}
                        </span>
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-full border transition-[transform,background-color,border-color] duration-500 ${
                            open
                              ? "rotate-180 border-transparent bg-[image:var(--accent)] text-espresso"
                              : "border-ink-faint bg-ivory text-clay group-hover/head:scale-110 group-hover/head:border-clay/40"
                          }`}
                        >
                          <ChevronDownIcon className="h-5 w-5" />
                        </span>
                      </span>

                      {/* accent bar: grows a little on hover, fills fully when open */}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-0 left-0 h-[3px] bg-[image:var(--accent)] transition-[width] duration-700 ease-out ${
                          open ? "w-full" : "w-0 group-hover/head:w-1/3"
                        }`}
                      />
                    </button>
                  </h3>
                ) : (
                  <h3 className={`relative flex items-center gap-4 sm:gap-5 ${headPad}`}>
                    {heading}
                    {offer && category.id === offer.categoryId ? (
                      <span className="shrink-0 rounded-full bg-[image:var(--accent)] px-3 py-1 font-body text-xs font-semibold text-espresso shadow-md">
                        {offer.scheduleShort} · {offer.price}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-ink-faint px-3 py-1 font-body text-xs font-normal text-ink-dim">
                        Coming soon
                      </span>
                    )}
                  </h3>
                )}

                {expandable && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`relative grid transition-[grid-template-rows] duration-500 ease-out ${
                      open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    {/* inert keeps closed items out of the tab order and away from screen readers */}
                    <div className="overflow-hidden" inert={!open}>
                      <div className="h-px bg-[image:var(--accent)] opacity-60" />
                      <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 sm:p-6 lg:grid-cols-4">
                        {items.map((item, i) => (
                          <div
                            key={item.id}
                            className={`transition-[opacity,translate,scale] duration-500 ease-out ${
                              open ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-95 opacity-0"
                            }`}
                            style={{ transitionDelay: open ? `${120 + i * 45}ms` : "0ms" }}
                          >
                            {/* gradient card; the slow background shift on hover is the only motion here besides the lift */}
                            <div className="group/item relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/70 bg-[image:var(--soft)] bg-[length:220%_220%] bg-[position:0%_0%] shadow-[0_22px_40px_-26px_var(--glow)] transition-[translate,box-shadow,background-position] duration-700 hover:-translate-y-1.5 hover:bg-[position:100%_100%] hover:shadow-[0_32px_52px_-24px_var(--glow)]">
                              <div className="relative">
                                {/* soft spotlight behind the product */}
                                <div
                                  aria-hidden="true"
                                  className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.85),transparent_68%)]"
                                />
                                {item.image ? (
                                  // mix-blend-multiply lets each photo's white/grey backdrop take on the card's gradient
                                  // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    loading="lazy"
                                    className="relative aspect-square w-full object-cover mix-blend-multiply transition-transform duration-500 group-hover/item:scale-105"
                                  />
                                ) : (
                                  <div className="relative flex aspect-square items-center justify-center">
                                    <Icon className="h-12 w-12 text-espresso/45" />
                                  </div>
                                )}
                                {item.price && (
                                  <span className="absolute right-2.5 top-2.5 rounded-full bg-[image:var(--accent)] px-2.5 py-1 font-body text-xs font-semibold text-espresso shadow-md">
                                    {item.price}
                                  </span>
                                )}
                              </div>
                              <div className="relative flex flex-1 flex-col justify-between gap-3 bg-white/45 p-3.5">
                                <p className="font-display text-base text-ink">{item.name}</p>
                                <QuantityControl id={item.id} name={item.name} />
                              </div>
                              <span
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[image:var(--accent)] transition-transform duration-500 group-hover/item:scale-x-100"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {category.badge && (
                // seal pinned over the card's top-left corner; sits outside the clipped inner box so it can overhang
                // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                <img
                  src={category.badge.image}
                  alt={category.badge.label}
                  loading="lazy"
                  className="pointer-events-none absolute -left-1.5 -top-1.5 z-10 h-auto w-14 drop-shadow-[0_8px_12px_rgb(var(--rgb-ink)/0.35)] sm:w-16"
                />
              )}
            </div>
          </RevealOnScroll>
        );
      })}
    </div>
  );
}
