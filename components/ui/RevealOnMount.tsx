"use client";

import { useEffect, useState, type ReactNode } from "react";

type RevealOnMountProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

/** Opacity/translate entrance animation, triggered once on mount (e.g. above-the-fold hero content). */
export function RevealOnMount({ children, className = "", delayMs = 0 }: RevealOnMountProps) {
  const [visible, setVisible] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- matchMedia is client-only
    setCanAnimate(!reduce);
    if (reduce) {
      setVisible(true);
      return;
    }
    const id = window.setTimeout(() => setVisible(true), 20);
    return () => window.clearTimeout(id);
  }, []);

  const style = canAnimate
    ? {
        transitionDelay: `${delayMs}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(18px)",
      }
    : undefined;

  return (
    <div className={`${canAnimate ? "transition-[opacity,transform] duration-700 ease-out" : ""} ${className}`} style={style}>
      {children}
    </div>
  );
}
