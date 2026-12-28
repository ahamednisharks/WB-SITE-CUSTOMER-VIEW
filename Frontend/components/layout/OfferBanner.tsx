import { CrescentIcon, InstagramIcon, SparkleIcon } from "@/components/ui/icons";
import { FestiveDecor } from "@/components/visual/FestiveDecor";
import { business } from "@/content/site-content";
import { greeting, themeName } from "@/content/theme";
import { getSiteData } from "@/lib/site-data";

const GreetingIcon = themeName === "eid" ? CrescentIcon : SparkleIcon;

/**
 * The top-of-page offer banner. Dark wine gradient with gold hairlines, a
 * slow light streak and a softly glowing price; content comes from the
 * active main offer in the database. Hidden when there is no offer or greeting.
 */
export async function OfferBanner() {
  const { offer } = await getSiteData();
  if (!offer && !greeting) return null;

  return (
    <section id="top" aria-label={offer ? `${offer.badge}: ${offer.item} ${offer.price}` : greeting?.banner} className="relative isolate overflow-hidden bg-night-drift">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-sun opacity-80" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-sun opacity-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/6 -skew-x-12 animate-bar-shine bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <FestiveDecor placement="banner" />

      {/* Festival greeting (content/theme.ts), above the offer. */}
      {greeting && (
        <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-2.5 border-b border-linen/10 px-5 pb-2 pt-2.5 text-center sm:px-8">
          <GreetingIcon className="h-4 w-4 shrink-0 animate-twinkle text-amber" />
          <p className="font-display text-base leading-snug text-gradient-light sm:text-lg">{greeting.banner}</p>
          <GreetingIcon className="h-4 w-4 shrink-0 animate-twinkle text-amber [animation-delay:1.2s]" />
        </div>
      )}

      {/* Wide screens: one row. Medium: offer + button, then the terms below. Phones: stacked. */}
      {offer && (
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5 px-5 py-3 text-center sm:px-8 xl:gap-x-4 xl:px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 md:order-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso shadow-[0_8px_18px_-8px_rgb(var(--rgb-orange)/0.9)]">
              <SparkleIcon className="h-3.5 w-3.5 animate-twinkle" />
              {offer.badge}
            </span>

            <p className="flex items-baseline gap-2 font-display text-lg leading-none text-linen sm:text-2xl">
              <span>{offer.item} at just</span>
              <span className="animate-glow-pulse text-3xl text-gradient-light sm:text-4xl">{offer.price}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-espresso-dim md:order-3 md:basis-full xl:order-2 xl:basis-auto sm:text-sm xl:text-[13px]">
            <span className="font-medium text-linen">{offer.schedule}</span>
            <span aria-hidden="true" className="hidden h-1 w-1 rotate-45 bg-amber sm:block" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-linen/25 bg-white/5 px-3 py-1 backdrop-blur">
              <InstagramIcon className="h-3.5 w-3.5 text-amber" />
              {offer.condition}
            </span>
          </div>

          <a
            href={business.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-sun inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold md:order-2 xl:order-3 sm:text-sm"
          >
            {offer.ctaLabel} {business.instagramHandle}
          </a>
        </div>
      )}
    </section>
  );
}
