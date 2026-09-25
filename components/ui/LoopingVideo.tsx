"use client";

import { useEffect, useRef } from "react";

type LoopingVideoProps = {
  src: string;
  poster?: string;
  className?: string;
};

/**
 * A muted, looping video that only plays while it is on screen — for videos
 * further down the page, so they don't decode in the background. Stays on its
 * first frame for visitors who prefer reduced motion.
 */
export function LoopingVideo({ src, poster, className }: LoopingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Autoplay is blocked unless the element is muted before play() is called,
    // and React doesn't reliably emit the `muted` attribute.
    video.muted = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Autoplay refused (e.g. low-power mode) — the poster/first frame stays visible.
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      tabIndex={-1}
      className={className}
    />
  );
}
