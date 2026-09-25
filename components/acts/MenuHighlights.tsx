import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { business, menuHighlights, showcaseItems } from "@/content/site-content";

function priceFor(categoryId: string, itemId: string) {
  return showcaseItems.find((c) => c.id === categoryId)?.items?.find((i) => i.id === itemId)?.price;
}

export function MenuHighlights() {
  return (
    <section className="px-6 py-16 sm:px-12">
      <div className="mx-auto max-w-4xl text-center">
        <RevealOnScroll>
          <p className="mx-auto w-fit text-xs uppercase tracking-[0.3em] text-gradient">A few favourites</p>
          <h2 className="mt-3 font-display text-2xl text-ink sm:text-3xl">If you don&apos;t know where to start</h2>
        </RevealOnScroll>

        <RevealOnScroll delayMs={60} className="mt-7 flex flex-wrap justify-center gap-2.5">
          {menuHighlights.map((pick) => {
            const price = priceFor(pick.categoryId, pick.id);
            return (
              <span
                key={pick.id}
                className="rounded-full border border-ink-faint bg-gradient-to-br from-ivory to-linen-deep px-4 py-1.5 font-display text-sm text-ink"
              >
                {pick.name}
                {price && <span className="ml-2 font-body text-xs font-semibold text-clay">{price}</span>}
              </span>
            );
          })}
        </RevealOnScroll>

        <RevealOnScroll delayMs={120} className="mt-8">
          {business.whatsappE164 ? (
            <a
              href={`https://wa.me/${business.whatsappE164}?text=${encodeURIComponent(business.whatsappMessage)}`}
              target="_blank"
              rel="noreferrer"
              className="btn-sun inline-block rounded-full px-7 py-3 text-sm font-semibold"
            >
              Order on WhatsApp
            </a>
          ) : (
            <span className="inline-block rounded-full border border-ink-faint px-7 py-3 text-sm text-ink-dim/70">
              WhatsApp (placeholder)
            </span>
          )}
        </RevealOnScroll>
      </div>
    </section>
  );
}
