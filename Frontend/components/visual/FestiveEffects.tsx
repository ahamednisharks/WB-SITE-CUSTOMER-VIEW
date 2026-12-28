"use client";

import { useEffect, useRef } from "react";
import { themeName } from "@/content/theme";

// Bright enough to read as light on both the dark video and the pale page.
const FIREWORK_COLORS = ["#ffd66b", "#ff6b9a", "#7fd4ff", "#b58cff", "#7dffb0", "#ff9f43", "#fff4d6"];
// Eid click stars: gold and white, with a touch of the festival-light colours.
const STAR_COLORS = ["#f6dc8a", "#ffd66b", "#fffaf0", "#7fe8b8", "#ffb3d1"];

/** Wait for the intro splash to finish (its CSS timeline ends at 2.75s) before the first show. */
const INTRO_MS = 3000;
/** New Year: a quick volley of rockets after the intro, then one every few seconds. */
const OPENING_ROCKETS = 10;
/** Hard cap so a burst of clicks can't bog down a slow phone. */
const MAX_PARTICLES = 900;

type Kind = "rocket" | "spark" | "flash" | "star" | "ring" | "meteor";

type Particle = {
  kind: Kind;
  x: number;
  y: number;
  /** px per ms */
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  color: string;
  rot: number;
  spin: number;
  /** rockets: the height they explode at */
  targetY: number;
  /** sparks that flicker as they fade */
  glitter: boolean;
  /** sparks that pop into a few tiny white bits when they burn out */
  crackle: boolean;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

function particle(kind: Kind, x: number, y: number, props: Partial<Particle> = {}): Particle {
  return {
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    age: 0,
    life: 1000,
    size: 2,
    color: "#fff",
    rot: 0,
    spin: 0,
    targetY: 0,
    glitter: false,
    crackle: false,
    ...props,
  };
}

/** A five-point star centred on the current origin. */
function starPath(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.45 : radius;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
}

/**
 * Page-wide celebration layer for the festival themes (content/theme.ts):
 * - New Year: fireworks over the top of the page after the intro, and a
 *   cracker that bursts wherever the visitor clicks or taps.
 * - Eid: a spray of glowing stars wherever the visitor clicks or taps, and the
 *   odd shooting star across the top of the page.
 * One fixed canvas that never takes the pointer. The animation loop only runs
 * while something is on screen, the automatic shows only play over the video
 * banner (data-festive-sky) while it's in view, and none of it runs for
 * visitors who prefer reduced motion.
 */
export function FestiveEffects() {
  if (themeName === "normal") return null;
  return <CelebrationCanvas eid={themeName === "eid"} />;
}

function CelebrationCanvas({ eid }: { eid: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    /** Smaller bursts on small screens, so one doesn't fill a phone. */
    const spread = () => Math.min(1, Math.max(0.5, Math.min(width, height) / 900));

    const add = (p: Particle) => {
      if (particles.length < MAX_PARTICLES) particles.push(p);
    };

    const burst = (x: number, y: number, count: number, speed: number) => {
      const colors = [pick(FIREWORK_COLORS), pick(FIREWORK_COLORS)];
      // about one burst in three ends in a crackle of tiny white pops
      const crackle = Math.random() < 0.35;
      add(particle("flash", x, y, { life: 300, size: speed * 230, color: colors[0] }));
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.08, 0.08);
        const v = speed * rand(0.55, 1);
        add(
          particle("spark", x, y, {
            vx: Math.cos(angle) * v,
            vy: Math.sin(angle) * v,
            life: rand(1000, 1700),
            size: rand(1.8, 3),
            color: colors[i % 2],
            glitter: Math.random() < 0.3,
            crackle: crackle && i % 2 === 0,
          }),
        );
      }
    };

    const crackleBits = (x: number, y: number) => {
      for (let i = 0; i < 3; i++) {
        const angle = rand(0, Math.PI * 2);
        const v = rand(0.08, 0.18);
        add(particle("spark", x, y, { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: rand(180, 320), size: 1.3, color: "#fffdf2" }));
      }
    };

    const step = (dt: number) => {
      const drag = Math.pow(0.985, dt / 16.7);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.kind === "rocket") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y <= p.targetY) {
            particles.splice(i, 1);
            burst(p.x, p.y, Math.round(rand(90, 130)), rand(0.28, 0.4) * spread());
            continue;
          }
        } else if (p.kind === "spark" || p.kind === "star") {
          p.vx *= drag;
          p.vy = p.vy * drag + (p.kind === "spark" ? 0.00018 : 0.00022) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.spin * dt;
        } else if (p.kind === "meteor") {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        if (p.age >= p.life) {
          particles.splice(i, 1);
          if (p.crackle) crackleBits(p.x, p.y);
        }
      }
    };

    const draw = () => {
      if (eid) {
        ctx.clearRect(0, 0, width, height);
      } else {
        // Fade the previous frame instead of clearing it, so sparks leave short trails.
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalCompositeOperation = "lighter";

      for (const p of particles) {
        const t = Math.min(Math.max(p.age / p.life, 0), 1);
        if (p.kind === "rocket") {
          ctx.globalAlpha = 1;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "spark") {
          let alpha = 1 - t * t;
          if (p.glitter && t > 0.45 && Math.random() < 0.5) alpha *= 0.15;
          const r = p.size * (1 - t * 0.4);
          ctx.fillStyle = p.color;
          // soft halo first, so the spark still reads over bright parts of the video
          ctx.globalAlpha = alpha * 0.25;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "flash") {
          const r = p.size * (0.6 + 0.4 * t);
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
          glow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
          glow.addColorStop(0.35, p.color);
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.globalAlpha = (1 - t) * 0.8;
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "star") {
          const pop = t < 0.1 ? t / 0.1 : 1;
          ctx.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = p.color;
          starPath(ctx, p.size * pop);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "ring") {
          ctx.globalAlpha = (1 - t) * 0.8;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2 * (1 - t) + 0.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (1 - (1 - t) * (1 - t)), 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.kind === "meteor") {
          const tail = 150;
          const speed = Math.hypot(p.vx, p.vy);
          const tx = p.x - (p.vx / speed) * tail;
          const ty = p.y - (p.vy / speed) * tail;
          const streak = ctx.createLinearGradient(tx, ty, p.x, p.y);
          streak.addColorStop(0, "rgba(255, 250, 240, 0)");
          streak.addColorStop(1, p.color);
          ctx.globalAlpha = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
          ctx.strokeStyle = streak;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (now: number) => {
      // rAF's timestamp can be a little earlier than the performance.now() taken in start()
      const dt = Math.min(Math.max(now - last, 0), 48);
      last = now;
      step(dt);
      draw();
      if (particles.length) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const start = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    /** The on-screen part of the video banner (marked data-festive-sky), where the automatic show plays; null when it's scrolled away. */
    const sky = () => {
      const box = document.querySelector("[data-festive-sky]")?.getBoundingClientRect();
      if (!box) return window.scrollY < height ? { top: 0, bottom: height * 0.5 } : null;
      const top = Math.max(box.top, 0);
      const bottom = Math.min(box.bottom, height);
      return bottom - top > 120 ? { top, bottom } : null;
    };

    const launchRocket = (band: { top: number; bottom: number }) => {
      const targetY = rand(band.top + (band.bottom - band.top) * 0.15, band.top + (band.bottom - band.top) * 0.6);
      const duration = rand(650, 950);
      add(
        particle("rocket", rand(0.12, 0.88) * width, height + 8, {
          vx: rand(-0.04, 0.04),
          vy: -(height + 8 - targetY) / duration,
          life: duration + 400,
          size: 2,
          color: "#fff4d6",
          targetY,
        }),
      );
      start();
    };

    const sprinkleStars = (x: number, y: number) => {
      add(particle("ring", x, y, { life: 500, size: 34, color: pick(STAR_COLORS) }));
      const count = Math.round(rand(10, 15));
      for (let i = 0; i < count; i++) {
        const angle = rand(0, Math.PI * 2);
        const v = rand(0.1, 0.3);
        add(
          particle("star", x, y, {
            vx: Math.cos(angle) * v,
            vy: Math.sin(angle) * v - 0.12,
            life: rand(1000, 1600),
            size: rand(4.5, 10),
            color: pick(STAR_COLORS),
            rot: rand(0, Math.PI * 2),
            spin: rand(-0.006, 0.006),
          }),
        );
      }
      start();
    };

    const shootingStar = (band: { top: number; bottom: number }) => {
      add(
        particle("meteor", rand(0.05, 0.6) * width, rand(band.top + 10, band.top + (band.bottom - band.top) * 0.4), {
          vx: rand(0.7, 1),
          vy: rand(0.22, 0.38),
          life: 850,
          size: 1.6,
          color: "#fffaf0",
        }),
      );
      start();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      if (eid) {
        sprinkleStars(event.clientX, event.clientY);
      } else {
        burst(event.clientX, event.clientY, 70, 0.27 * spread());
        start();
      }
    };

    // Automatic show: only while the video banner is on screen and the tab is visible.
    let opening = eid ? 0 : OPENING_ROCKETS;
    let timer = 0;
    const tick = () => {
      const band = document.hidden ? null : sky();
      if (band) {
        if (eid) shootingStar(band);
        else launchRocket(band);
      }
      let delay: number;
      if (opening > 0) {
        opening--;
        delay = rand(180, 420);
      } else {
        delay = eid ? rand(3500, 7000) : rand(1300, 3000);
      }
      timer = window.setTimeout(tick, delay);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    timer = window.setTimeout(tick, INTRO_MS);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [eid]);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-60 h-full w-full" />;
}
