import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { PinIcon } from "@/components/ui/icons";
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

/**
 * Google's key-free "Share → Embed a map" format, pointed at the shop's own
 * listing: the pin sits on the exact spot, labelled with the shop's name, with
 * the address card and rating shown on top.
 */
function mapEmbedSrc() {
  const { lat, lng } = business.geo;
  const place = encodeURIComponent(business.googleMaps.featureId);
  const name = encodeURIComponent(business.name);
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1962!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${place}!2s${name}!5e0!3m2!1sen!2sin!5m2!1sen!2sin`;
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
          <div className="group mt-10 overflow-hidden rounded-2xl border border-ink-faint shadow-[0_25px_50px_-35px_rgb(var(--rgb-ink)/0.4)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
            <img
              src="/images/display-case.avif"
              alt=""
              className="h-56 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 sm:h-72"
            />
          </div>
        </RevealOnScroll>

        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <RevealOnScroll delayMs={80} className="h-full">
            <div className="h-full overflow-hidden rounded-2xl border border-ink-faint shadow-[0_25px_50px_-35px_rgb(var(--rgb-ink)/0.4)]">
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
            <div className="flex h-full flex-col justify-center gap-6 rounded-2xl border border-ink-faint bg-ivory p-6 shadow-[0_25px_50px_-35px_rgb(var(--rgb-ink)/0.25)] sm:p-8">
              <div>
                <p className="w-fit text-xs uppercase tracking-wide text-gradient">Address</p>
                <p className="mt-1 text-ink">{business.addressLine}</p>
                <p className="text-ink-dim">
                  {business.locality}, {business.region} {business.postalCode}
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

                <a
                  href={business.googleMaps.directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-ink-faint px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-clay/40 hover:bg-clay/5 hover:text-clay"
                >
                  <PinIcon className="h-4 w-4" />
                  Get directions
                </a>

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
