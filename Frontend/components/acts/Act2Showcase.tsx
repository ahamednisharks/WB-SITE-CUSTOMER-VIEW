import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { MenuAccordion } from "@/components/acts/MenuAccordion";
import { getSiteData } from "@/lib/site-data";

export async function Act2Showcase() {
  const { categories, offer } = await getSiteData();

  return (
    <section id="showcase" className="relative isolate overflow-hidden bg-linen px-6 py-24 sm:px-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-24 -z-10 h-[30rem] w-[30rem] animate-float rounded-full bg-[radial-gradient(circle_closest-side,rgb(var(--rgb-gold)/0.28),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-24 -z-10 h-[32rem] w-[32rem] animate-float rounded-full bg-[radial-gradient(circle_closest-side,rgb(var(--rgb-clay)/0.12),transparent)] [animation-delay:-5s]"
      />

      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <p className="w-fit text-xs uppercase tracking-[0.3em] text-gradient">On the menu</p>
          <h2 className="mt-3 max-w-lg font-display text-3xl text-ink sm:text-5xl">Everything, baked and served fresh.</h2>
          <p className="mt-3 max-w-md text-sm text-ink-dim">Tap a category to see what&apos;s in it.</p>
        </RevealOnScroll>

        <MenuAccordion categories={categories} offer={offer} />
      </div>
    </section>
  );
}
