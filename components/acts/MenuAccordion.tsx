"use client";

import { useState, type CSSProperties } from "react";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { CakeIcon, ChevronDownIcon, CupIcon, IceCreamIcon, SnackIcon, WrapIcon } from "@/components/ui/icons";
import { showcaseItems, type ShowcaseItem } from "@/content/site-content";

const ICONS: Record<ShowcaseItem["icon"], typeof CakeIcon> = {
  cake: CakeIcon,
  snack: SnackIcon,
  cup: CupIcon,
  "ice-cream": IceCreamIcon,
  wrap: WrapIcon,
};

// Each category gets its own gradient, used for the icon badge, hover/open
// border, accent bar, price chips and glow. Kept light enough that the dark
// icon/text laid over it stays readable.
const ACCENTS: Record<string, { from: string; to: string }> = {
  cakes: { from: "#f9b8c8", to: "#ef7f8e" },
  sweets: { from: "#f7d06a", to: "#f29a3d" },
  "tea-coffee": { from: "#efc08e", to: "#c98657" },
  "ice-cream": { from: "#f9c9dc", to: "#c4b0f0" },
  shawarma: { from: "#f7b05c", to: "#ee6a55" },
};
const DEFAULT_ACCENT = { from: "#f7c95c", to: "#ee6a55" };

const PREVIEW_COUNT = 3;

/**
 * The menu, one animated card per category. Clicking a card opens its item
 * list (one open at a time); clicking it again closes it. Categories with no
 * items yet render as a non-interactive card.
 */
export function MenuAccordion() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mt-14 flex flex-col gap-5">
      {showcaseItems.map((category, index) => {
        const Icon = ICONS[category.icon];
        const items = category.items ?? [];
        const expandable = items.length > 0;
        const open = expandable && openId === category.id;
        const triggerId = `menu-${category.id}-trigger`;
        const panelId = `menu-${category.id}-panel`;
        const accent = ACCENTS[category.id] ?? DEFAULT_ACCENT;
        const previews = items.filter((item) => item.image).slice(0, PREVIEW_COUNT);
        const accentStyle = {
          "--accent": `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
          "--glow": `${accent.to}66`,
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
                    ? "shadow-[0_22px_40px_-34px_rgba(42,26,16,0.35)] hover:-translate-y-1 hover:shadow-[0_34px_64px_-34px_var(--glow)]"
                    : "shadow-[0_22px_40px_-34px_rgba(42,26,16,0.25)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 rounded-3xl bg-[image:var(--accent)] transition-opacity duration-500 ${
                  open ? "opacity-100" : expandable ? "opacity-0 group-hover:opacity-100" : "opacity-0"
                }`}
              />

              <div
                className={`relative overflow-hidden rounded-[calc(1.5rem-1px)] transition-colors duration-500 ${
                  open ? "bg-gradient-to-br from-ivory via-ivory to-linen" : "bg-ivory"
                }`}
              >
                {expandable ? (
                  <h3 className="relative">
                    <button
                      type="button"
                      id={triggerId}
                      aria-expanded={open}
                      aria-controls={panelId}
                      onClick={() => setOpenId(open ? null : category.id)}
                      className="group/head relative flex w-full items-center gap-4 overflow-hidden p-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-clay sm:gap-5 sm:p-6"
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
                  <h3 className="relative flex items-center gap-4 p-5 sm:gap-5 sm:p-6">
                    {heading}
                    <span className="shrink-0 rounded-full border border-ink-faint px-3 py-1 font-body text-xs font-normal text-ink-dim">
                      Coming soon
                    </span>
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
                            <div className="group/item relative h-full overflow-hidden rounded-2xl border border-ink-faint bg-ivory shadow-[0_20px_40px_-30px_rgba(42,26,16,0.3)] transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-transparent hover:shadow-[0_28px_48px_-26px_var(--glow)]">
                              <div className="relative">
                                {item.image ? (
                                  // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    loading="lazy"
                                    className="aspect-square w-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                                  />
                                ) : (
                                  <div className="flex aspect-square items-center justify-center bg-[image:var(--accent)] opacity-40">
                                    <Icon className="h-10 w-10 text-espresso" />
                                  </div>
                                )}
                                {item.price && (
                                  <span className="absolute right-2.5 top-2.5 rounded-full bg-[image:var(--accent)] px-2.5 py-1 font-body text-xs font-semibold text-espresso shadow-md">
                                    {item.price}
                                  </span>
                                )}
                              </div>
                              <p className="p-3.5 font-display text-base text-ink">{item.name}</p>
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
            </div>
          </RevealOnScroll>
        );
      })}
    </div>
  );
}
