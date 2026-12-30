import Link from "next/link";
import { business, footer } from "@/content/site-content";

const QUICK_LINKS = [
  { label: "Menu", href: "/#showcase" },
  { label: "Custom Cakes", href: "/#custom-cakes" },
  { label: "Our Story", href: "/#story" },
  { label: "Visit", href: "/#visit" },
];

export function Footer() {
  return (
    <footer className="bg-night px-6 py-14 sm:px-12">
      <div className="mx-auto grid max-w-5xl gap-10 border-t border-linen/10 pt-10 sm:grid-cols-4">
        <div className="sm:col-span-1">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
          <img src={business.logo} alt="" width={72} height={72} className="mb-3 h-[72px] w-[72px] rounded-full object-cover" />
          <p className="font-display text-xl text-linen">{business.name}</p>
          <p className="mt-2 max-w-sm text-sm text-espresso-dim">{footer.positioning}</p>
        </div>

        <div>
          <p className="w-fit text-xs uppercase tracking-wide text-gradient-light">Quick Links</p>
          <ul className="mt-3 flex flex-col gap-2 text-sm text-espresso-dim">
            {QUICK_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-amber">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="w-fit text-xs uppercase tracking-wide text-gradient-light">Contact</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-espresso-dim">
            <span>{business.addressLine}</span>
            <span>
              {business.locality}, {business.region} {business.postalCode}
            </span>
            {business.phones.map((phone) => (
              <a key={phone.e164} href={`tel:${phone.e164}`} className="transition-colors hover:text-amber">
                {phone.display}
              </a>
            ))}
          </div>
        </div>

        <div>
          <p className="w-fit text-xs uppercase tracking-wide text-gradient-light">Follow Us</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-espresso-dim">
            <a href={business.instagramUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-amber">
              Instagram
            </a>
            {business.facebookUrl ? (
              <a href={business.facebookUrl} target="_blank" rel="noreferrer" className="transition-colors hover:text-amber">
                Facebook
              </a>
            ) : (
              <span className="opacity-60">Facebook (link pending)</span>
            )}
            <a href="#top" className="transition-colors hover:text-amber">
              Back to top
            </a>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-10 max-w-5xl text-xs text-espresso-dim/70">
        © {new Date().getFullYear()} {business.name}
      </p>
    </footer>
  );
}
