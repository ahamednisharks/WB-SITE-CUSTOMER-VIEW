import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { InstagramIcon } from "@/components/ui/icons";
import { business, instagramCta } from "@/content/site-content";

export function InstagramCta() {
  return (
    <section className="px-6 py-16 sm:px-12">
      <RevealOnScroll className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-gradient">{instagramCta.eyebrow}</p>
        <h2 className="font-display text-2xl text-ink sm:text-3xl">{instagramCta.heading}</h2>
        <a
          href={business.instagramUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex items-center gap-2 rounded-full border border-ink-faint px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-clay/40 hover:bg-clay/5 hover:text-clay"
        >
          <InstagramIcon className="h-4 w-4" />
          {instagramCta.ctaLabel} {business.instagramHandle}
        </a>
      </RevealOnScroll>
    </section>
  );
}
