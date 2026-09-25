import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { business, stats } from "@/content/site-content";

function StatsStrip() {
  if (stats.length === 0) return null;

  return (
    <RevealOnScroll className="mx-auto grid max-w-3xl grid-cols-2 gap-6 px-6 pb-16 sm:grid-cols-3 sm:px-12">
      {stats.map((stat) => (
        <div key={stat.id} className="text-center">
          <p className="w-fit font-display text-4xl text-gradient">
            <AnimatedCounter value={stat.value} suffix={stat.suffix} />
          </p>
          <p className="mt-1 text-xs uppercase tracking-wide text-ink-dim">{stat.label}</p>
        </div>
      ))}
    </RevealOnScroll>
  );
}

function mapEmbedSrc() {
  const query = [business.addressLine, business.locality, business.region, business.countryName]
    .filter(Boolean)
    .join(", ");
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

export function Act4Visit() {
  return (
    <section id="visit" className="bg-cream px-6 py-24 sm:px-12">
      <StatsStrip />

      <div className="mx-auto max-w-5xl">
        <RevealOnScroll>
          <p className="w-fit text-xs uppercase tracking-[0.3em] text-gradient">Visit</p>
          <h2 className="mt-3 font-display text-3xl text-ink sm:text-5xl">Come say hello.</h2>
          <p className="mt-3 max-w-lg text-ink-dim">Stop by, call ahead, or order for pickup — Main Bazaar Road, Parasurama Puram, right opposite Aysha Clinic.</p>
        </RevealOnScroll>

        <RevealOnScroll delayMs={40}>
          <div className="group mt-10 overflow-hidden rounded-2xl border border-ink-faint shadow-[0_25px_50px_-35px_rgba(42,26,16,0.4)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
            <img
              src="/images/display-case.avif"
              alt=""
              className="h-56 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 sm:h-72"
            />
          </div>
        </RevealOnScroll>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <RevealOnScroll delayMs={80}>
            <div className="overflow-hidden rounded-2xl border border-ink-faint shadow-[0_25px_50px_-35px_rgba(42,26,16,0.4)]">
              <iframe
                title={`${business.name} on Google Maps`}
                src={mapEmbedSrc()}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full grayscale-[0.15] sm:h-full sm:min-h-80"
              />
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={140}>
            <div className="flex h-full flex-col justify-center gap-6 rounded-2xl border border-ink-faint bg-ivory p-6 shadow-[0_25px_50px_-35px_rgba(42,26,16,0.25)] sm:p-8">
              <div>
                <p className="w-fit text-xs uppercase tracking-wide text-gradient">Address</p>
                <p className="mt-1 text-ink">{business.addressLine}</p>
                <p className="text-ink-dim">
                  {business.locality}, {business.region}
                </p>
              </div>

              <div>
                <p className="w-fit text-xs uppercase tracking-wide text-gradient">Hours</p>
                {business.hours.length > 0 ? (
                  <ul className="mt-1 space-y-0.5 text-ink-dim">
                    {business.hours.map((h) => (
                      <li key={h.days}>
                        {h.days}: {h.time}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-ink-dim/70">To be confirmed — placeholder pending owner input.</p>
                )}
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {business.phones.map((phone) => (
                  <a
                    key={phone.e164}
                    href={`tel:${phone.e164}`}
                    className="btn-sun rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    Call {phone.display}
                  </a>
                ))}

                {business.whatsappE164 ? (
                  <a
                    href={`https://wa.me/${business.whatsappE164}?text=${encodeURIComponent(business.whatsappMessage)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-ink-faint px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-clay/40 hover:bg-clay/5 hover:text-clay"
                  >
                    Order on WhatsApp
                  </a>
                ) : (
                  <span className="rounded-full border border-ink-faint px-5 py-2.5 text-sm text-ink-dim/70">WhatsApp (placeholder)</span>
                )}
              </div>

              <div className="flex gap-4 pt-1 text-sm">
                <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="text-ink-dim transition-colors hover:text-amber-deep">
                  Instagram
                </a>
                {business.facebookUrl ? (
                  <a href={business.facebookUrl} target="_blank" rel="noreferrer" className="text-ink-dim transition-colors hover:text-amber-deep">
                    Facebook
                  </a>
                ) : (
                  <span className="text-ink-dim/50">Facebook (link pending)</span>
                )}
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
