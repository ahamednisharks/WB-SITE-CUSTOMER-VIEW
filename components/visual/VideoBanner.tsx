"use client";

import { useEffect, useRef } from "react";
import { hero } from "@/content/site-content";

/**
 * Full-width looping video banner at the top of the page. Muted + inline so
 * browsers allow it to play on its own; left paused (first frame) for visitors
 * who prefer reduced motion.
 */
export function VideoBanner() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // React doesn't reliably emit the `muted` attribute, and autoplay is
    // blocked unless the element is muted before play() is called.
    video.muted = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    video.play().catch(() => {
      // Autoplay refused (e.g. low-power mode) — the first frame stays visible.
    });
  }, []);

  return (
    <section id="top" aria-hidden="true" className="relative h-[42vh] min-h-[220px] overflow-hidden bg-espresso sm:h-[60vh]">
      <video
        ref={videoRef}
        src={hero.bannerVideo}
        muted
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-linen to-transparent" />
    </section>
  );
}
