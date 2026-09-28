import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { LoopingVideo } from "@/components/ui/LoopingVideo";
import { SparkleIcon } from "@/components/ui/icons";
import { business, favouritesVideo, menuHighlights, showcaseItems } from "@/content/site-content";

function priceFor(categoryId: string, itemId: string) {
  return showcaseItems.find((c) => c.id === categoryId)?.items?.find((i) => i.id === itemId)?.price;
}

/** A full-bleed video band: the clip fills the section, a dark tint keeps the text readable. */
export function MenuHighlights() {
  return (
    <section className="relative isolate flex min-h-[28rem] items-center overflow-hidden bg-espresso px-6 py-20 sm:min-h-[36rem] sm:px-12 sm:py-28">
      {/* the footage is decorative, so it is hidden from screen readers */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <LoopingVideo
          src={favouritesVideo.src}
          poster={favouritesVideo.poster}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* light tint: a little darker at the edges and behind the text, a hint of wine to match the theme */}
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/55 via-espresso/20 to-espresso/60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgb(var(--rgb-espresso)/0.5),transparent)]" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl text-center">
        <RevealOnScroll>
          <p className="mx-auto w-fit text-xs font-semibold uppercase tracking-[0.3em] text-gradient-light drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
            A few favourites
          </p>
          <h2 className="mt-3 font-display text-3xl text-linen drop-shadow-[0_2px_14px_rgba(0,0,0,0.7)] sm:text-5xl">
            If you don&apos;t know where to start
          </h2>
        </RevealOnScroll>

        <RevealOnScroll delayMs={60} className="mt-8 flex flex-wrap justify-center gap-2.5">
          {menuHighlights.map((pick) => {
            const price = priceFor(pick.categoryId, pick.id);
            return (
              <span
                key={pick.id}
                className="rounded-full border border-linen/30 bg-espresso/35 px-4 py-1.5 font-display text-sm text-linen backdrop-blur-sm"
              >
                {pick.name}
                {price && <span className="ml-2 font-body text-xs font-semibold text-gradient-light">{price}</span>}
              </span>
            );
          })}
        </RevealOnScroll>

        <RevealOnScroll delayMs={120} className="mt-9">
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
            <span className="inline-block rounded-full border border-linen/30 bg-white/5 px-7 py-3 text-sm text-linen/70 backdrop-blur-sm">
              WhatsApp (placeholder)
            </span>
          )}
        </RevealOnScroll>
      </div>

      <span className="absolute bottom-5 left-6 z-10 inline-flex items-center gap-1.5 rounded-full border border-linen/25 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-linen backdrop-blur-sm sm:left-12">
        <SparkleIcon className="h-3.5 w-3.5 animate-twinkle text-amber" />
        {favouritesVideo.caption}
      </span>
    </section>
  );
}
