import type { CSSProperties } from "react";

// Classic festival serial-light colours.
const BULB_COLORS = ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#f72585", "#ff9f1c"];

/**
 * A string of coloured festival lights drooping in scallops across the top of
 * its (positioned) parent. The bulbs light up in three alternating groups, like
 * chasing serial lights. Phones get every other bulb. Decorative only.
 */
export function LightString({
  scallops = 4,
  bulbsPerScallop = 7,
  sag = "2.25rem",
  className = "",
}: {
  scallops?: number;
  bulbsPerScallop?: number;
  /** How far the wire droops in the middle of each scallop (any CSS length). */
  sag?: string;
  className?: string;
}) {
  // Wire: one quadratic curve per scallop in a 100×10 box stretched over the element,
  // so a point at fraction t along a scallop sits 4·t·(1−t) of the sag below the top.
  const seg = 100 / scallops;
  let wire = "M0 0";
  for (let s = 0; s < scallops; s++) wire += ` Q${(s + 0.5) * seg} 20 ${(s + 1) * seg} 0`;

  const bulbs = [];
  for (let s = 0; s < scallops; s++) {
    for (let b = 1; b <= bulbsPerScallop; b++) {
      const t = b / (bulbsPerScallop + 1);
      const i = s * bulbsPerScallop + b - 1;
      bulbs.push({ i, left: `${((s + t) * seg).toFixed(2)}%`, drop: (4 * t * (1 - t)).toFixed(3) });
    }
  }

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 ${className}`} style={{ height: sag }}>
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={wire} fill="none" className="stroke-espresso/60" strokeWidth={1.2} vectorEffect="non-scaling-stroke" />
      </svg>
      {bulbs.map(({ i, left, drop }) => (
        <span
          key={i}
          className={`absolute -translate-x-1/2 animate-bulb-glow ${i % 2 ? "max-sm:hidden" : ""}`}
          style={
            {
              left,
              top: `calc(${sag} * ${drop})`,
              animationDelay: `${(i % 3) * 0.55}s`,
              "--bulb": BULB_COLORS[i % BULB_COLORS.length],
            } as CSSProperties
          }
        >
          <span className="mx-auto block h-1 w-1.5 rounded-[1px] bg-espresso/80" />
          <span className="block h-3.5 w-2.5 rounded-[45%_45%_50%_50%/40%_40%_60%_60%] bg-(--bulb) shadow-[0_0_10px_2px_var(--bulb)]" />
        </span>
      ))}
    </div>
  );
}
