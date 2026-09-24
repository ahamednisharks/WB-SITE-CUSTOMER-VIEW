"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealOnScrollProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  as?: "div" | "li";
};

/**
 * Opacity/transform reveal on viewport entry via IntersectionObserver.
 * Renders content visible-by-default (no JS / prefers-reduced-motion), so
 * this only ever adds motion — it never gates content visibility.
 */
export function RevealOnScroll({ children, className = "", delayMs = 0, as = "div" }: RevealOnScrollProps) {
  const ref = useRef<HTMLDivElement | HTMLLIElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);

  useEffect(() => {
    // matchMedia only exists client-side, so this can't be read during render.
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanAnimate(!reduce);
    if (reduce) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as;
  const style = canAnimate
    ? {
        transitionDelay: `${delayMs}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
      }
    : undefined;

  return (
    <Tag
      ref={ref as never}
      className={`${canAnimate ? "transition-[opacity,transform] duration-700 ease-out" : ""} ${className}`}
      style={style}
    >
      {children}
    </Tag>
  );
}
