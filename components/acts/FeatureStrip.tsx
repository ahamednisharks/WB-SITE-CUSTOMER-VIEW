import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { LoopingVideo } from "@/components/ui/LoopingVideo";
import { GiftIcon, GridIcon, HeartIcon, WheatIcon } from "@/components/ui/icons";
import { featureHighlights, featureVideo, type FeatureHighlight } from "@/content/site-content";

const ICONS: Record<FeatureHighlight["icon"], typeof WheatIcon> = {
  wheat: WheatIcon,
  grid: GridIcon,
  gift: GiftIcon,
  heart: HeartIcon,
};

/** The four highlights over a full-bleed "making of" video, on frosted cards so they stay readable. */
export function FeatureStrip() {
  return (
    <section className="relative isolate overflow-hidden bg-espresso px-6 py-16 sm:px-12 sm:py-24">
      {/* the footage is decorative, so it is hidden from screen readers */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <LoopingVideo
          src={featureVideo.src}
          poster={featureVideo.poster}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* the clip has bright patches (white cabinets, pale dough), so the tint is a little stronger than on the cookies band */}
        <div className="absolute inset-0 bg-gradient-to-b from-espresso/60 via-espresso/35 to-espresso/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgb(var(--rgb-wine)/0.25),transparent_70%)]" />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {featureHighlights.map((feature, i) => {
          const Icon = ICONS[feature.icon];
          return (
            <RevealOnScroll key={feature.id} delayMs={i * 60} className="h-full">
              <div className="group h-full rounded-2xl border border-linen/20 bg-espresso/40 p-5 text-center shadow-[0_24px_44px_-28px_rgba(0,0,0,0.7)] backdrop-blur-md transition-[translate,border-color,background-color] duration-300 hover:-translate-y-1 hover:border-amber/50 hover:bg-espresso/55 sm:p-6 sm:text-left">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sun text-espresso shadow-[0_12px_22px_-12px_rgb(var(--rgb-orange)/0.9)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:mx-0">
                  <Icon className="h-6 w-6" />
                </span>
                <p className="mt-4 font-display text-lg text-linen">{feature.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-linen/80">{feature.line}</p>
              </div>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
