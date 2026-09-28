import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { craftSteps, story } from "@/content/site-content";

export function Act3Craft() {
  return (
    <section id="story" className="bg-blush px-6 py-24 sm:px-12">
      <div className="mx-auto max-w-6xl">
        <RevealOnScroll>
          <p className="w-fit text-xs uppercase tracking-[0.3em] text-gradient">{story.eyebrow}</p>
          <h2 className="mt-3 max-w-lg font-display text-3xl text-ink sm:text-5xl">{story.heading}</h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-dim sm:text-base">{story.body}</p>
        </RevealOnScroll>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start lg:gap-16">
          <RevealOnScroll delayMs={40} className="lg:order-2">
            <div className="group aspect-[4/5] overflow-hidden rounded-[2rem] border border-ink-faint shadow-[0_35px_70px_-35px_rgb(var(--rgb-ink)/0.4)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
              <img
                src="/images/patisserie-case.avif"
                alt=""
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </RevealOnScroll>

          <ol className="border-t border-ink-faint lg:order-1">
            {craftSteps.map((step, i) => (
              <RevealOnScroll key={step.id} as="li" delayMs={i * 70} className="border-b border-ink-faint">
                <div className="flex items-start gap-6 py-7">
                  <span className="w-12 shrink-0 font-display text-3xl text-gradient opacity-60">{step.number}</span>
                  <div>
                    <h3 className="font-display text-xl text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-dim">{step.line}</p>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
