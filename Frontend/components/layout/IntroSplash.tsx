"use client";

import { useEffect, useState } from "react";
import { FestiveDecor } from "@/components/visual/FestiveDecor";
import { business } from "@/content/site-content";
import { greeting } from "@/content/theme";

/** A 640px copy of the logo (41 KB vs 185 KB) so the splash isn't stuck waiting on the network. */
const SPLASH_LOGO = "/images/WB-logo-intro.webp";

/** The CSS timeline (`--animate-intro-*` in globals.css) ends at 2.75s; this adds slack before unmounting. */
const REMOVE_AFTER_MS = 3200;

/**
 * Full-screen intro shown each time the site is opened: the logo blooms in, a gold
 * ring draws around it, then the screen parts like two doors onto the page.
 *
 * The whole show is CSS, so it's already covering the page in the server-rendered
 * HTML (no flash of content) and hides itself even if JavaScript never loads. The
 * script only removes it from the DOM afterwards. Visitors who prefer reduced
 * motion never see it.
 */
export function IntroSplash() {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setDone(true), REMOVE_AFTER_MS);
    return () => window.clearTimeout(id);
  }, []);

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-100 touch-none overflow-hidden animate-intro-root motion-reduce:hidden [--intro-logo:clamp(11rem,44vmin,18rem)]"
    >
      {/* The two halves of the night gradient that part at the end (sized to the full screen so they read as one surface). */}
      <div className="absolute inset-x-0 top-0 h-[calc(50%+1px)] animate-intro-door-up bg-night bg-[length:100%_200%] bg-top" />
      <div className="absolute inset-x-0 bottom-0 h-[calc(50%+1px)] animate-intro-door-down bg-night bg-[length:100%_200%] bg-bottom" />

      <div className="absolute inset-0 flex animate-intro-stage-out flex-col items-center justify-center gap-6">
        <div className="relative w-(--intro-logo)">
          {/* Black core (the logo's own background is pure black, so its edges disappear into it) with a warm rim. */}
          <div className="absolute left-[52.7%] top-[52%] aspect-square w-[300%] -translate-x-1/2 -translate-y-1/2 animate-intro-aura bg-[radial-gradient(circle_closest-side,#000_0_54%,rgb(var(--rgb-orange)/0.2)_71%,rgb(var(--rgb-clay)/0.08)_86%,transparent)]" />

          <div className="relative isolate animate-intro-logo overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no next/image optimizer */}
            <img
              src={SPLASH_LOGO}
              alt=""
              width={640}
              height={613}
              fetchPriority="high"
              className="block h-auto w-full"
            />
            <div className="absolute inset-y-0 left-0 w-[45%] -skew-x-12 animate-intro-shine bg-gradient-to-r from-transparent via-white/80 to-transparent mix-blend-overlay" />
          </div>

          {/* Centred on the logo's badge, which sits slightly right of and below the image's own centre. */}
          <svg
            viewBox="0 0 100 100"
            className="absolute -left-[11.3%] -top-[14.8%] w-[128%] -rotate-90"
            fill="none"
          >
            <defs>
              <linearGradient id="intro-ring-gradient" x1="0" y1="0" x2="1" y2="1">
                {/* colours via `style`: SVG presentation attributes don't reliably resolve var() */}
                <stop offset="0%" style={{ stopColor: "var(--color-gold)" }} />
                <stop offset="55%" style={{ stopColor: "var(--color-orange)" }} />
                <stop offset="100%" style={{ stopColor: "var(--color-coral)" }} />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="49.5"
              pathLength="1"
              stroke="url(#intro-ring-gradient)"
              strokeWidth="0.6"
              strokeDasharray="1 1"
              className="animate-intro-ring"
            />
          </svg>

          <FestiveDecor placement="splash" />
        </div>

        <p className="mt-[calc(var(--intro-logo)*0.2)] flex animate-intro-tagline items-center gap-3 text-xs font-medium uppercase tracking-[0.4em] text-linen/90 sm:text-sm">
          <span className="h-px w-6 bg-sun opacity-70" />
          {greeting ? greeting.splash : `Baked in ${business.locality}`}
          <span className="h-px w-6 bg-sun opacity-70" />
        </p>
      </div>
    </div>
  );
}
