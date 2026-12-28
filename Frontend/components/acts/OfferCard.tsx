"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { InstagramIcon, SparkleIcon } from "@/components/ui/icons";
import { business } from "@/content/site-content";
import type { Offer } from "@/lib/site-data";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_NAMES: Record<string, string> = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

// [position, animation delay, size] for the little stars drifting around the card
const SPARKLES = [
  ["right-6 top-6", "0s", "h-4 w-4"],
  ["right-24 bottom-10", "1.1s", "h-3 w-3"],
  ["right-1/3 top-5", "2.1s", "h-3 w-3"],
  ["right-10 bottom-1/3", "0.6s", "h-2.5 w-2.5"],
] as const;

/** Weekday in India, since the bakery (and its offer days) run on local time. */
function todayInIndia() {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Kolkata" }).format(new Date());
}

function nextOfferDay(today: string, offerDays: string[]) {
  const start = WEEK.indexOf(today);
  for (let i = 1; i <= 7; i++) {
    const day = WEEK[(start + i) % 7];
    if (offerDays.includes(day)) return day;
  }
  return null;
}

/**
 * The offer as a ticket-style card: a gradient border that travels around it,
 * a floating price, glowing day chips, and a spotlight that follows the pointer.
 * Today's weekday is worked out after mount so the static HTML never disagrees
 * with the visitor's actual day.
 */
export function OfferCard({ offer }: { offer: Offer }) {
  const [today, setToday] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Date is only meaningful client-side, so it can't be read during render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(todayInIndia());
  }, []);

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - box.left}px`);
    card.style.setProperty("--my", `${event.clientY - box.top}px`);
  };

  const isOfferDay = today !== null && offer.days.includes(today);
  const next = today !== null && !isOfferDay ? nextOfferDay(today, offer.days) : null;

  return (
    <section id="offer" aria-labelledby="offer-heading" className="px-6 py-12 sm:px-12 sm:py-16">
      <RevealOnScroll className="mx-auto max-w-5xl">
        {/* Border layer: a conic gradient that rotates; the notches below sit on top of it. */}
        <div className="group relative rounded-[1.75rem] border-spin p-[2px] shadow-[0_44px_80px_-44px_rgb(var(--rgb-clay)/0.6)] transition-[translate,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-[0_54px_90px_-40px_rgb(var(--rgb-coral)/0.6)]">
          {/* ticket notches (wide screens: the price panel is 18rem wide) */}
          <span
            aria-hidden="true"
            className="absolute -top-3 left-[calc(18rem+2px)] z-20 -ml-3 hidden h-6 w-6 rounded-full bg-linen md:block"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-3 left-[calc(18rem+2px)] z-20 -ml-3 hidden h-6 w-6 rounded-full bg-linen md:block"
          />

          <div
            ref={cardRef}
            onMouseMove={onMouseMove}
            className="relative isolate overflow-hidden rounded-[calc(1.75rem-2px)] bg-night-drift md:flex"
          >
            {/* pointer-following spotlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 bg-[radial-gradient(420px_circle_at_var(--mx,50%)_var(--my,50%),rgb(var(--rgb-gold)/0.16),transparent_60%)]"
            />
            {/* slow light streak */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/6 -skew-x-12 animate-bar-shine bg-gradient-to-r from-transparent via-white/10 to-transparent"
            />

            {/* Price panel */}
            <div className="relative flex shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden bg-sun px-8 py-9 text-center text-espresso md:w-72">
              <span
                aria-hidden="true"
                className="absolute h-44 w-44 animate-ping rounded-full border border-espresso/25 [animation-duration:3.6s]"
              />
              <span aria-hidden="true" className="absolute h-60 w-60 rounded-full border border-espresso/10" />
              <p className="relative text-xs font-bold uppercase tracking-[0.28em]">{offer.item}</p>
              <p className="relative animate-bob font-display text-7xl leading-none sm:text-8xl">{offer.price}</p>
              <p className="relative text-xs font-semibold uppercase tracking-[0.22em] text-espresso/70">
                {offer.scheduleShort}
              </p>
            </div>

            {/* Details */}
            <div className="relative flex-1 border-t-2 border-dashed border-linen/25 p-6 sm:p-9 md:border-l-2 md:border-t-0">
              {SPARKLES.map(([position, delay, size]) => (
                <span
                  key={position}
                  aria-hidden="true"
                  className={`pointer-events-none absolute ${position} animate-twinkle text-amber/70`}
                  style={{ animationDelay: delay }}
                >
                  <SparkleIcon className={size} />
                </span>
              ))}

              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-espresso shadow-[0_8px_18px_-8px_rgb(var(--rgb-orange)/0.9)]">
                <SparkleIcon className="h-3.5 w-3.5 animate-twinkle" />
                {offer.badge}
              </span>

              <h2 id="offer-heading" className="mt-4 font-display text-3xl leading-tight text-linen sm:text-4xl">
                {offer.schedule}
              </h2>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-espresso-dim">
                <InstagramIcon className="h-4 w-4 text-amber" />
                {offer.condition}
              </p>

              <ul aria-label="Offer days" className="mt-6 grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                {WEEK.map((day) => {
                  const active = offer.days.includes(day);
                  const isToday = today === day;
                  return (
                    <li
                      key={day}
                      className={`relative flex h-11 items-center justify-center rounded-xl text-xs font-semibold sm:w-14 ${
                        active
                          ? "animate-glow-pulse bg-sun text-espresso shadow-[0_12px_22px_-10px_rgb(var(--rgb-orange)/0.9)]"
                          : "border border-linen/15 text-linen/40"
                      } ${isToday ? "ring-2 ring-linen ring-offset-2 ring-offset-espresso" : ""}`}
                    >
                      {day}
                      {isToday && (
                        <span className="absolute -top-2 rounded-full bg-linen px-1.5 text-[9px] font-bold uppercase leading-4 text-espresso">
                          Today
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>

              <p className="mt-3 min-h-5 text-sm text-linen/80" aria-live="polite">
                {isOfferDay && "It's an offer day today."}
                {next && `Next offer day: ${DAY_NAMES[next]}.`}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={business.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-sun inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                >
                  <InstagramIcon className="h-4 w-4" />
                  {offer.ctaLabel} {business.instagramHandle}
                </a>
                <a href="#showcase" className="text-sm font-medium text-linen/80 transition-colors hover:text-amber">
                  See the menu &rarr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
