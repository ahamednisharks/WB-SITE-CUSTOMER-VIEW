import { CrescentIcon, LanternIcon, SparkleIcon, StarIcon } from "@/components/ui/icons";
import { LightString } from "@/components/visual/LightString";
import { themeName } from "@/content/theme";

type Placement = "banner" | "video" | "hero" | "splash";
type Twinkle = readonly [position: string, delay: string, size: string];

// Twinkling stars (Eid) or sparkles (New Year): [position, animation delay, size].
// The banner's sit in the corners, clear of its text.
const BANNER_TWINKLES: readonly Twinkle[] = [
  ["left-[3%] top-1.5", "0s", "h-3 w-3"],
  ["left-[11%] bottom-1.5 hidden sm:block", "1.2s", "h-2 w-2"],
  ["right-[4%] top-2", "0.6s", "h-3 w-3"],
  ["right-[13%] bottom-1.5 hidden sm:block", "1.8s", "h-2 w-2"],
];

// Eid night sky over the video banner, clear of the lights along the top and the badge top-right.
const SKY_STARS: readonly Twinkle[] = [
  ["left-[20%] top-[16%] text-gold", "0s", "h-3 w-3"],
  ["left-[31%] top-[32%] text-white", "1.1s", "h-2 w-2"],
  ["left-[44%] top-[14%] text-gold", "0.4s", "h-3.5 w-3.5"],
  ["left-[57%] top-[28%] text-white", "1.7s", "h-2.5 w-2.5"],
  ["left-[68%] top-[18%] hidden text-gold sm:block", "0.9s", "h-3 w-3"],
  ["left-[14%] top-[44%] hidden text-white sm:block", "2.3s", "h-2 w-2"],
  ["left-[50%] top-[40%] hidden text-gold sm:block", "1.3s", "h-2 w-2"],
  ["left-[76%] top-[38%] hidden text-white md:block", "0.2s", "h-2.5 w-2.5"],
];

const HERO_TWINKLES: readonly Twinkle[] = [
  ["left-[46%] top-8", "0s", "h-4 w-4"],
  ["right-[40%] top-28 hidden sm:block", "1.4s", "h-3 w-3"],
  ["left-[5%] bottom-16", "0.7s", "h-5 w-5"],
  ["right-[5%] bottom-1/3 hidden sm:block", "2.2s", "h-4 w-4"],
  ["left-[38%] bottom-8 hidden lg:block", "1s", "h-3 w-3"],
];

// Eid lanterns hanging from the top edge of the hero: [position, string length, lantern width, swing delay].
// Kept short: on wide screens they hang just above the photo card, which would hide anything longer.
const LANTERNS = [
  ["flex right-[22%] sm:right-[16%]", "h-3 sm:h-7", "w-6 sm:w-8", "0s"],
  ["hidden sm:flex right-[26%]", "h-2", "w-7", "-1.6s"],
  ["hidden lg:flex right-[34%]", "h-9", "w-6", "-3.1s"],
] as const;

// New Year confetti: [left, fall duration, delay, piece]. Negative delays = already falling on load.
const CONFETTI = [
  ["4%", "11s", "-2s", "h-2.5 w-1.5 bg-amber"],
  ["12%", "9s", "-6s", "h-2 w-2 rounded-full bg-clay"],
  ["19%", "13s", "-9s", "h-2.5 w-1.5 bg-coral"],
  ["27%", "10s", "-1s", "h-2 w-2 rounded-full bg-amber"],
  ["35%", "12s", "-7s", "h-2.5 w-1.5 bg-clay"],
  ["43%", "9.5s", "-4s", "h-2 w-2 rounded-full bg-coral"],
  ["51%", "11.5s", "-10s", "h-2.5 w-1.5 bg-amber"],
  ["59%", "8.5s", "-3s", "h-2 w-2 rounded-full bg-clay"],
  ["67%", "12.5s", "-8s", "h-2.5 w-1.5 bg-coral"],
  ["75%", "10.5s", "-5s", "h-2 w-2 rounded-full bg-amber"],
  ["84%", "9s", "-2.5s", "h-2.5 w-1.5 bg-clay"],
  ["93%", "11s", "-6.5s", "h-2 w-2 rounded-full bg-coral"],
] as const;

// Around the intro's ring: [angle in degrees (0 = right, -90 = top), distance from its centre in %, size in %, delay].
// Nothing goes straight below the ring, where the tagline is.
const SPLASH_STARS = [
  [-100, 60, 5, "0s"],
  [-55, 64, 6, "0.5s"],
  [-15, 60, 4, "1s"],
  [25, 64, 5, "0.3s"],
  [155, 62, 4, "0.8s"],
  [-170, 64, 5, "1.2s"],
] as const;

const SPLASH_SPARKLES = [
  [-150, 62, 6, "0s"],
  [-110, 68, 8, "0.4s"],
  [-70, 62, 6, "0.8s"],
  [-30, 68, 8, "0.2s"],
  [10, 62, 6, "0.6s"],
  [40, 60, 5, "1s"],
  [140, 60, 5, "0.5s"],
  [170, 66, 7, "0.9s"],
] as const;

/** A point on a circle around the centre of the parent box, as left/top percentages. */
function around(angle: number, distance: number, size: number) {
  const rad = (angle * Math.PI) / 180;
  return {
    left: `${(50 + distance * Math.cos(rad)).toFixed(2)}%`,
    top: `${(50 + distance * Math.sin(rad)).toFixed(2)}%`,
    width: `${size}%`,
    height: `${size}%`,
  };
}

function Twinkles({ items, eid, className }: { items: readonly Twinkle[]; eid: boolean; className: string }) {
  const Icon = eid ? StarIcon : SparkleIcon;
  return (
    <>
      {items.map(([position, delay, size]) => (
        <span key={position} className={`absolute ${position} animate-twinkle ${className}`} style={{ animationDelay: delay }}>
          <Icon className={size} />
        </span>
      ))}
    </>
  );
}

/**
 * Festival decorations for the current theme (content/theme.ts); renders
 * nothing for the normal theme. Purely decorative, CSS/SVG only: it fills the
 * nearest positioned parent and is hidden from screen readers and the pointer.
 * `banner` and `hero` sit behind their section's content; `video` goes over the
 * top video banner (Eid only); `splash` goes inside the intro's logo box and
 * fades in with the tagline. The moving effects (fireworks, click stars) are in
 * FestiveEffects.
 */
export function FestiveDecor({ placement, className = "" }: { placement: Placement; className?: string }) {
  if (themeName === "normal") return null;
  const eid = themeName === "eid";

  if (placement === "video") {
    // New Year: the fireworks in FestiveEffects play over the video instead.
    if (!eid) return null;
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
        <LightString scallops={5} sag="2.5rem" />
        <CrescentIcon className="absolute left-[6%] top-[20%] h-14 w-14 -rotate-12 text-gold animate-glow-pulse sm:h-24 sm:w-24" />
        <Twinkles items={SKY_STARS} eid className="" />
      </div>
    );
  }

  if (placement === "banner") {
    return (
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
        <Twinkles items={BANNER_TWINKLES} eid={eid} className="text-amber/80" />
      </div>
    );
  }

  if (placement === "splash") {
    const points = eid ? SPLASH_STARS : SPLASH_SPARKLES;
    const Icon = eid ? StarIcon : SparkleIcon;
    return (
      // Centred on the ring (same centre as the aura in IntroSplash); the inner box does the fade-in,
      // since the animation's `translate` would otherwise undo the centring.
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-[52.7%] top-[52%] aspect-square w-[128%] -translate-x-1/2 -translate-y-1/2 ${className}`}
      >
        <div className="relative h-full w-full animate-intro-tagline">
          {eid && (
            <span
              className="absolute -translate-x-1/2 -translate-y-1/2 -rotate-12 text-gold drop-shadow-[0_0_12px_rgb(var(--rgb-gold)/0.6)]"
              style={around(-138, 64, 16)}
            >
              <CrescentIcon className="h-full w-full" />
            </span>
          )}
          {points.map(([angle, distance, size, delay], i) => (
            <span
              key={angle}
              className={`absolute -translate-x-1/2 -translate-y-1/2 animate-twinkle ${i % 2 ? "text-linen/80" : "text-gold"}`}
              style={{ ...around(angle, distance, size), animationDelay: delay }}
            >
              <Icon className="h-full w-full" />
            </span>
          ))}
        </div>
      </div>
    );
  }

  // hero
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {eid ? (
        <>
          <LightString scallops={4} sag="1.75rem" />
          <CrescentIcon className="absolute right-3 top-10 h-12 w-12 -rotate-12 text-amber opacity-70 animate-glow-pulse sm:right-[3%] sm:top-14 sm:h-20 sm:w-20 sm:opacity-90 lg:h-24 lg:w-24" />
          {LANTERNS.map(([position, string, width, delay]) => (
            <div
              key={position}
              className={`absolute top-0 origin-top animate-lantern-swing flex-col items-center ${position}`}
              style={{ animationDelay: delay }}
            >
              <span className={`w-px bg-amber/60 ${string}`} />
              <LanternIcon className={`${width} -mt-px text-amber-deep drop-shadow-[0_6px_14px_rgb(var(--rgb-gold)/0.7)]`} />
            </div>
          ))}
          <Twinkles items={HERO_TWINKLES} eid className="text-amber/70" />
        </>
      ) : (
        <>
          {CONFETTI.map(([left, duration, delay, piece], i) => (
            // full-height column, piece at its bottom edge — see confetti-fall in globals.css.
            // Phones get every other piece, since the headline fills most of the width there.
            <div
              key={left}
              className={`absolute inset-y-0 w-2 animate-confetti-fall motion-reduce:hidden ${i % 2 ? "max-sm:hidden" : ""}`}
              style={{ left, animationDuration: duration, animationDelay: delay }}
            >
              <span className={`absolute bottom-0 left-0 block animate-confetti-flutter opacity-70 ${piece}`} />
            </div>
          ))}
          <Twinkles items={HERO_TWINKLES} eid={false} className="text-amber" />
        </>
      )}
    </div>
  );
}
