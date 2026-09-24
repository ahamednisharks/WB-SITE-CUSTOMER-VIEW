import { business } from "@/content/site-content";

/** Full-bleed editorial photo break between sections, with a tagline overlay. */
export function PhotoBand() {
  return (
    <section className="relative h-[46vh] min-h-[280px] overflow-hidden sm:h-[58vh]">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
      <img src="/images/banner-croissant.jpg" alt="" className="absolute inset-0 h-full w-full animate-slow-zoom object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/15 to-transparent" />
      <div className="relative flex h-full items-end px-6 pb-10 sm:px-12 sm:pb-14">
        <p className="max-w-md font-display text-xl italic leading-snug text-linen sm:text-3xl">{business.positioning}</p>
      </div>
    </section>
  );
}
