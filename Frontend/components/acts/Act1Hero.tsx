import { FestiveDecor } from "@/components/visual/FestiveDecor";
import { HeroPhotoCard } from "@/components/visual/HeroPhotoCard";
import { RevealOnMount } from "@/components/ui/RevealOnMount";
import { hero } from "@/content/site-content";

export function Act1Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-hero px-6 pb-20 pt-14 sm:px-12 sm:pb-28 sm:pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-8 -z-10 h-[34rem] w-[34rem] animate-float rounded-full bg-[radial-gradient(circle_closest-side,rgb(var(--rgb-gold)/0.4),rgb(var(--rgb-coral)/0.14)_55%,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 bottom-4 -z-10 h-[28rem] w-[28rem] animate-float rounded-full bg-[radial-gradient(circle,rgb(var(--rgb-clay)/0.14),transparent_65%)] [animation-delay:-4s]"
      />
      <FestiveDecor placement="hero" className="-z-10" />

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="max-w-xl">
          <RevealOnMount>
            <p className="w-fit text-xs uppercase tracking-[0.3em] text-gradient">{hero.eyebrow}</p>

            <h1 className="mt-5 font-display text-4xl leading-[1.08] text-ink sm:text-5xl md:text-6xl">
              {hero.headline.map((line, i) => (
                <span key={line} className={`block ${i === hero.headline.length - 1 ? "w-fit pb-1 text-gradient" : ""}`}>
                  {line}
                </span>
              ))}
            </h1>
          </RevealOnMount>

          <RevealOnMount delayMs={150}>
            <p className="mt-6 max-w-md text-balance text-base leading-relaxed text-ink-dim sm:text-lg">{hero.subhead}</p>
            <p className="mt-2 text-xs text-ink-dim/70">Draft copy — pending owner approval.</p>
          </RevealOnMount>

          <RevealOnMount delayMs={280}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href={hero.primaryCta.href}
                className="btn-sun rounded-full px-7 py-3.5 text-sm font-semibold"
              >
                {hero.primaryCta.label}
              </a>
              <a
                href={hero.secondaryCta.href}
                className="rounded-full border border-ink-faint px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:border-clay/40 hover:bg-clay/5 hover:text-clay"
              >
                {hero.secondaryCta.label}
              </a>
            </div>
          </RevealOnMount>
        </div>

        <RevealOnMount delayMs={120}>
          <HeroPhotoCard />
        </RevealOnMount>
      </div>
    </section>
  );
}
