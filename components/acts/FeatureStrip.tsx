import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { GiftIcon, GridIcon, HeartIcon, WheatIcon } from "@/components/ui/icons";
import { featureHighlights, type FeatureHighlight } from "@/content/site-content";

const ICONS: Record<FeatureHighlight["icon"], typeof WheatIcon> = {
  wheat: WheatIcon,
  grid: GridIcon,
  gift: GiftIcon,
  heart: HeartIcon,
};

export function FeatureStrip() {
  return (
    <section className="px-6 py-14 sm:px-12">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 sm:grid-cols-4 sm:gap-10">
        {featureHighlights.map((feature, i) => {
          const Icon = ICONS[feature.icon];
          return (
            <RevealOnScroll key={feature.id} delayMs={i * 60} className="text-center sm:text-left">
              <Icon className="mx-auto h-7 w-7 text-amber sm:mx-0" />
              <p className="mt-3 font-display text-lg text-ink">{feature.label}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-dim">{feature.line}</p>
            </RevealOnScroll>
          );
        })}
      </div>
    </section>
  );
}
