import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { BirthdayIcon, BriefcaseIcon, HeartIcon, RingsIcon, SparkleIcon } from "@/components/ui/icons";
import { business, customCakeCta, occasions, type Occasion } from "@/content/site-content";

const ICONS: Record<Occasion["icon"], typeof BirthdayIcon> = {
  birthday: BirthdayIcon,
  rings: RingsIcon,
  heart: HeartIcon,
  briefcase: BriefcaseIcon,
  sparkle: SparkleIcon,
};

export function CustomCakeCta() {
  const whatsappHref = business.whatsappE164
    ? `https://wa.me/${business.whatsappE164}?text=${encodeURIComponent("Hi! I'd like to talk about a custom cake order.")}`
    : "#visit";

  return (
    <section id="custom-cakes" className="bg-espresso px-6 py-20 sm:px-12">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 text-center">
        <RevealOnScroll>
          <p className="text-xs uppercase tracking-[0.3em] text-amber">{customCakeCta.eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl text-linen sm:text-4xl">{customCakeCta.heading}</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso-dim sm:text-base">{customCakeCta.body}</p>
        </RevealOnScroll>

        <RevealOnScroll delayMs={80} className="flex flex-wrap justify-center gap-6 sm:gap-8">
          {occasions.map((occasion) => {
            const Icon = ICONS[occasion.icon];
            return (
              <div key={occasion.id} className="flex flex-col items-center gap-2 text-espresso-dim">
                <Icon className="h-6 w-6 text-amber" />
                <span className="text-xs">{occasion.label}</span>
              </div>
            );
          })}
        </RevealOnScroll>

        <RevealOnScroll delayMs={140}>
          <a
            href={whatsappHref}
            target={business.whatsappE164 ? "_blank" : undefined}
            rel={business.whatsappE164 ? "noreferrer" : undefined}
            className="inline-block rounded-full bg-amber px-7 py-3.5 text-sm font-semibold text-espresso transition-colors hover:bg-amber-deep"
          >
            {customCakeCta.ctaLabel}
          </a>
        </RevealOnScroll>
      </div>
    </section>
  );
}
