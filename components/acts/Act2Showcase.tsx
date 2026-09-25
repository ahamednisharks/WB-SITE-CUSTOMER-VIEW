import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { NumberedLabel } from "@/components/ui/NumberedLabel";
import { CakeIcon, CupIcon, IceCreamIcon, SnackIcon, WrapIcon } from "@/components/ui/icons";
import { showcaseItems, type ShowcaseItem } from "@/content/site-content";

const ICONS: Record<ShowcaseItem["icon"], typeof CakeIcon> = {
  cake: CakeIcon,
  snack: SnackIcon,
  cup: CupIcon,
  "ice-cream": IceCreamIcon,
  wrap: WrapIcon,
};

// Rotating tint for the placeholder image tile — real photos will replace
// this once the owner supplies them, so it just needs to look intentional.
const TILE_TINTS = ["from-amber/25 to-clay/10", "from-clay/10 to-amber/25", "from-amber/20 to-linen-deep"];

export function Act2Showcase() {
  return (
    <section id="showcase" className="bg-linen px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <p className="w-fit text-xs uppercase tracking-[0.3em] text-gradient">On the menu</p>
          <h2 className="mt-3 max-w-lg font-display text-3xl text-ink sm:text-5xl">Everything, baked and served fresh.</h2>
        </RevealOnScroll>

        <div className="mt-14 flex flex-col gap-16">
          {showcaseItems.map((category) => {
            const Icon = ICONS[category.icon];
            return (
              <div key={category.id}>
                <RevealOnScroll className="flex items-start gap-4">
                  <NumberedLabel number={category.number} className="pt-1" />
                  <div>
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-6 w-6 text-amber" />
                      <h3 className="font-display text-2xl text-ink sm:text-3xl">{category.title}</h3>
                    </div>
                    <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-ink-dim">{category.description}</p>
                  </div>
                </RevealOnScroll>

                {category.items && category.items.length > 0 && (
                  <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {category.items.map((item, i) => (
                      <RevealOnScroll key={item.id} delayMs={i * 40}>
                        <div className="group h-full overflow-hidden rounded-2xl border border-ink-faint bg-ivory shadow-[0_20px_40px_-30px_rgba(42,26,16,0.3)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-clay/30 hover:shadow-[0_26px_44px_-26px_rgba(194,37,95,0.4)]">
                          {item.image ? (
                            // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
                            <img
                              src={item.image}
                              alt={item.name}
                              className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div
                              className={`flex aspect-square items-center justify-center bg-gradient-to-br ${
                                TILE_TINTS[i % TILE_TINTS.length]
                              }`}
                            >
                              <Icon className="h-9 w-9 text-amber/60" />
                            </div>
                          )}
                          <div className="p-3.5">
                            <p className="font-display text-base text-ink">{item.name}</p>
                            {item.price && <p className="mt-0.5 text-xs text-ink-dim">{item.price}</p>}
                          </div>
                        </div>
                      </RevealOnScroll>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
