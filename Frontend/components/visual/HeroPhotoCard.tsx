"use client";

import { useEffect, useState } from "react";

const FRAMES = ["/images/hero-cake-1.webp", "/images/hero-cake-2.webp", "/images/hero-cake-3.webp"];
const INTERVAL_MS = 6500;

/**
 * The hero's product visual: real studio photos crossfading slowly inside a
 * framed card, backed by the bakery's flat-lay photo. No 3D model, no motion
 * beyond a slow opacity crossfade (skipped entirely under prefers-reduced-motion).
 */
export function HeroPhotoCard() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % FRAMES.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-ink-faint bg-linen-deep shadow-[0_35px_70px_-35px_rgb(var(--rgb-ink)/0.4)] sm:aspect-[3/4]">
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
        <img
          src="/images/hero-bg.avif"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,_rgb(var(--rgb-gold)/0.3)_0%,_transparent_55%)]" />

        {FRAMES.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer
          <img
            key={src}
            src={src}
            alt=""
            fetchPriority={i === 0 ? "high" : "auto"}
            className="absolute inset-0 h-full w-full object-contain p-8 transition-opacity duration-[1400ms] ease-in-out sm:p-10"
            style={{ opacity: i === active ? 1 : 0 }}
          />
        ))}
      </div>

      <div className="absolute -bottom-5 left-6 rounded-full border border-ink-faint bg-ivory px-5 py-2.5 text-xs font-medium tracking-wide text-ink shadow-[0_15px_30px_-15px_rgb(var(--rgb-ink)/0.3)] sm:text-sm">
        Freshly baked, every day
      </div>
    </div>
  );
}
