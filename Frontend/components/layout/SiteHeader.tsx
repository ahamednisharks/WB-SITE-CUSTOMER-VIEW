"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountButton } from "@/components/account/AccountButton";
import { CartButton } from "@/components/cart/CartButton";
import { InstagramIcon, PhoneIcon, PinIcon } from "@/components/ui/icons";
import { business } from "@/content/site-content";
import type { MenuItem } from "@/lib/site-data";

const NAV_LINKS = [
  { label: "Menu", href: "/#showcase" },
  { label: "Custom Cakes", href: "/#custom-cakes" },
  { label: "Story", href: "/#story" },
  { label: "Visit", href: "/#visit" },
];

function UtilityBar() {
  return (
    <div className="hidden border-b border-ink-faint/60 bg-night sm:block">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-8 py-2 text-xs text-espresso-dim">
        <span className="inline-flex items-center gap-1.5">
          <PinIcon className="h-3.5 w-3.5" />
          {business.locality}, {business.region}
        </span>

        <div className="flex items-center gap-5">
          {business.phones.map((phone) => (
            <a
              key={phone.e164}
              href={`tel:${phone.e164}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-amber"
            >
              <PhoneIcon className="h-3.5 w-3.5" />
              {phone.display}
            </a>
          ))}
          <a
            href={business.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-amber"
          >
            <InstagramIcon className="h-3.5 w-3.5" />
            {business.instagramHandle}
          </a>
        </div>
      </div>
    </div>
  );
}

export function SiteHeader({ menuItems }: { menuItems: MenuItem[] }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur transition-[background-color,border-color,box-shadow] duration-300 supports-[backdrop-filter]:bg-linen/70 ${
        scrolled ? "border-ink-faint bg-linen/85 shadow-[0_1px_0_rgb(var(--rgb-ink)/0.05)]" : "border-transparent bg-linen/40"
      }`}
    >
      <UtilityBar />

      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/#top" className="flex items-center gap-3 font-display text-lg tracking-wide text-ink">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
          <img src={business.logo} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
          {business.name}
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 text-sm text-ink-dim sm:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-amber-deep">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {/* No room for this beside the cart on small screens; the floating WhatsApp button covers it there. */}
          <Link
            href="/#visit"
            className="btn-sun hidden rounded-full px-4 py-2 text-sm font-semibold tracking-wide lg:block"
          >
            Order on WhatsApp
          </Link>
          <AccountButton />
          <CartButton menuItems={menuItems} />
        </div>
      </div>

      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-sun opacity-70" />
    </header>
  );
}
