import { WhatsAppIcon } from "@/components/ui/icons";
import { business } from "@/content/site-content";

/**
 * Persistent floating order shortcut. Positioned higher on mobile so it
 * doesn't collide with DraftBadge's centered bottom pill at narrow widths.
 */
export function WhatsAppFloatButton() {
  const href = business.whatsappE164
    ? `https://wa.me/${business.whatsappE164}?text=${encodeURIComponent(business.whatsappMessage)}`
    : undefined;

  if (!href) {
    return (
      <span
        aria-disabled="true"
        title="WhatsApp number pending"
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-ink/40 text-linen/70 shadow-lg sm:bottom-6 sm:right-6"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </span>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sun text-espresso shadow-[0_15px_30px_-10px_rgb(var(--rgb-ink)/0.5)] transition-transform hover:scale-105 animate-pulse-ring sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
