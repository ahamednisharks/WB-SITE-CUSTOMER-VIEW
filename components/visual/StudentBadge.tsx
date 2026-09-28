import { GraduationCapIcon } from "@/components/ui/icons";
import { studentOffer } from "@/content/site-content";

// A 20-point starburst: alternating outer/inner radii around the centre of a 100×100 box.
const POINTS = 20;
const STARBURST = Array.from({ length: POINTS * 2 }, (_, i) => {
  const angle = (i * Math.PI) / POINTS;
  const radius = i % 2 === 0 ? 50 : 45;
  return `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`;
}).join(" ");

/**
 * Rosette badge for the top-right corner of the top banner: a slowly turning
 * gold starburst around a dark seal that stays upright. Positioned by its
 * parent (absolute, top/right) — see VideoBanner.
 */
export function StudentBadge() {
  return (
    <aside
      aria-label={`${studentOffer.item} ${studentOffer.price} for ${studentOffer.audience.toLowerCase()}`}
      className="absolute right-3 top-3 z-10 sm:right-8 sm:top-6"
    >
      <div className="relative h-[6.75rem] w-[6.75rem] animate-bob drop-shadow-[0_14px_22px_rgb(var(--rgb-espresso)/0.55)] sm:h-40 sm:w-40">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full animate-spin-slow">
          <defs>
            <linearGradient id="student-badge-gold" x1="0" y1="0" x2="1" y2="1">
              {/* colours via `style`: SVG presentation attributes don't reliably resolve var() */}
              <stop offset="0%" style={{ stopColor: "var(--color-gold-light)" }} />
              <stop offset="55%" style={{ stopColor: "var(--color-orange)" }} />
              <stop offset="100%" style={{ stopColor: "var(--color-coral)" }} />
            </linearGradient>
          </defs>
          <polygon points={STARBURST} fill="url(#student-badge-gold)" />
        </svg>

        <div className="absolute inset-[8%] flex flex-col items-center justify-center rounded-full bg-night pb-1 text-center">
          <span aria-hidden="true" className="absolute inset-[3px] rounded-full border border-dashed border-amber/50" />
          <GraduationCapIcon className="relative h-4 w-4 text-amber sm:h-5 sm:w-5" />
          <p className="relative mt-0.5 text-[9px] font-bold uppercase tracking-[0.22em] text-linen/80 sm:text-[10px]">
            {studentOffer.item}
          </p>
          <p className="relative font-display text-3xl leading-none text-gradient-light sm:text-5xl">{studentOffer.price}</p>
          <p className="relative mt-1 max-w-[78%] text-[8px] font-semibold uppercase leading-tight tracking-wider text-linen/85 sm:text-[10px]">
            {studentOffer.audience}
          </p>
        </div>
      </div>
    </aside>
  );
}
