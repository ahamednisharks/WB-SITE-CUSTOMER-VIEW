type IconProps = {
  className?: string;
};

const base = {
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/** Badge: school students */
export function GraduationCapIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="m2.5 9 9.5-4.5L21.5 9 12 13.5 2.5 9Z" />
      <path d="M6.5 11.3v4.4c0 1.3 2.5 2.8 5.5 2.8s5.5-1.5 5.5-2.8v-4.4" />
      <path d="M21.5 9v5" />
    </svg>
  );
}

/** Utility: expand/collapse arrow */
export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Category: Cakes */
export function CakeIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M4 12h16v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-7Z" />
      <path d="M4 12a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3" />
      <path d="M9 9V6.5M15 9V6.5" />
      <path d="M9 6.5c0-1 .7-1.5.7-2.5S9 2.5 9 2.5M15 6.5c0-1 .7-1.5.7-2.5S15 2.5 15 2.5" />
      <path d="M4 16.5h16" />
    </svg>
  );
}

/** Category: Sweets & Kaaram / snacks */
export function SnackIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M5 10.5 12 4l7 6.5-2.5 9.5h-9L5 10.5Z" />
      <path d="M9 14h6M9.7 17h4.6" />
    </svg>
  );
}

/** Category: Tea & Coffee */
export function CupIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M5 8h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Z" />
      <path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 5c0-.8.6-1.1.6-1.9S8 1.5 8 1.5M12 5c0-.8.6-1.1.6-1.9S12 1.5 12 1.5" />
    </svg>
  );
}

/** Category: Ice Cream */
export function IceCreamIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M8 10a4 4 0 0 1 8 0" />
      <path d="M7 10h10l-1 3H8l-1-3Z" />
      <path d="M9.5 13 12 21l2.5-8" />
    </svg>
  );
}

/** Category: Shawarma / wraps */
export function WrapIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M6 7h9a4.5 4.5 0 0 1 0 9H9" />
      <path d="M6 7c-1.5 1-1.5 8 0 9" />
      <path d="M9 9.5h5M9 12h6M9 14.5h4" />
    </svg>
  );
}

/** Feature: fresh ingredients */
export function WheatIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 21V5" />
      <path d="M12 6c-1.5 0-2.5-1-2.5-2.5S10.5 1 12 1s2.5 1 2.5 2.5S13.5 6 12 6Z" />
      <path d="M12 11c-1.5 0-2.5-1-2.5-2.5M12 11c1.5 0 2.5-1 2.5-2.5" />
      <path d="M12 16c-1.5 0-2.5-1-2.5-2.5M12 16c1.5 0 2.5-1 2.5-2.5" />
    </svg>
  );
}

/** Feature: wide variety */
export function GridIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}

/** Feature: custom orders */
export function GiftIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="4" y="9" width="16" height="11" rx="1" />
      <path d="M4 13h16" />
      <path d="M12 9v11" />
      <path d="M12 9C9 9 8 7.5 8 6.2 8 5 8.9 4 10.1 4c1.6 0 1.9 2.3 1.9 5Z" />
      <path d="M12 9c3 0 4-1.5 4-2.8C16 5 15.1 4 13.9 4c-1.6 0-1.9 2.3-1.9 5Z" />
    </svg>
  );
}

/** Feature: made with love / anniversary */
export function HeartIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 20s-7.5-4.6-9.8-9C.6 7.7 2 4.5 5.2 4.5c1.9 0 3.4 1 4.8 2.9 1.4-1.9 2.9-2.9 4.8-2.9 3.2 0 4.6 3.2 3 6.5-2.3 4.4-9.8 9-9.8 9Z" />
    </svg>
  );
}

/** Occasion: birthday */
export function BirthdayIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M4 20h16v-6a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v6Z" />
      <path d="M4 15h16" />
      <path d="M9 11V8M12 11V8M15 11V8" />
      <path d="M9 8c0-.7.5-1 .5-1.7S9 5 9 5M12 8c0-.7.5-1 .5-1.7S12 5 12 5M15 8c0-.7.5-1 .5-1.7S15 5 15 5" />
    </svg>
  );
}

/** Occasion: wedding */
export function RingsIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <circle cx="9" cy="14" r="4.5" />
      <circle cx="15" cy="14" r="4.5" />
      <path d="M12 5 10 9M12 5l2 4" />
    </svg>
  );
}

/** Occasion: corporate */
export function BriefcaseIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="3.5" y="7.5" width="17" height="12" rx="1.5" />
      <path d="M8.5 7.5V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v1.5" />
      <path d="M3.5 12.5h17" />
    </svg>
  );
}

/** Occasion: any occasion */
export function SparkleIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="M12 8a4 4 0 0 0 4 4 4 4 0 0 0-4 4 4 4 0 0 0-4-4 4 4 0 0 0 4-4Z" />
    </svg>
  );
}

/** Utility: location pin */
export function PinIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M12 21s7-6.4 7-11.5a7 7 0 1 0-14 0C5 14.6 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.3" />
    </svg>
  );
}

/** Utility: phone */
export function PhoneIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M6 3.5h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 4.5 5.1 1.5 1.5 0 0 1 6 3.5Z" />
    </svg>
  );
}

/** Utility: Instagram */
export function InstagramIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17" cy="7" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Utility: shopping cart */
export function CartIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M2.5 3.5h2.6l2.4 11.5h10.6l2.4-8.5H5.8" />
      <circle cx="8.8" cy="19" r="1.4" />
      <circle cx="16.8" cy="19" r="1.4" />
    </svg>
  );
}

/** Utility: remove */
export function TrashIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.3 10.8v5.2M13.7 10.8v5.2" />
    </svg>
  );
}

/** Utility: close */
export function CloseIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

/** Utility: account */
export function UserIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.8-3.7 3.8-5.5 7.5-5.5s6.7 1.8 7.5 5.5" />
    </svg>
  );
}

/** Utility: orders */
export function ReceiptIcon({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true">
      <path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21V3ZM9 8h6M9 12h6" />
    </svg>
  );
}

/** Google's "G", in its required colours */
export function GoogleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/** Utility: WhatsApp */
export function WhatsAppIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.3-.1-.4-.1-.6.1-.2.3-.7.9-.8 1-.1.2-.3.2-.6.1-.3-.1-1.2-.4-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.1-.3 0-.4.1-.6.1-.1.3-.3.4-.5.1-.1.2-.3.3-.4.1-.2 0-.3 0-.5s-.6-1.5-.9-2c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s1 2.6 1.1 2.8c.1.2 2 3 4.7 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.6-.7 1.9-1.3.2-.6.2-1.1.2-1.3-.1-.1-.2-.2-.5-.3Z" />
      <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.3A9.5 9.5 0 1 0 12 2.5Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Festive (Eid): crescent moon, filled */
export function CrescentIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

/** Festive: five-point star, filled */
export function StarIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="m12 2.5 2.9 6.1 6.6.7-4.9 4.5 1.3 6.6L12 17.1l-5.9 3.3 1.3-6.6-4.9-4.5 6.6-.7L12 2.5Z" />
    </svg>
  );
}

/** Festive (Eid): hanging lantern — body in currentColor, windows glow in --color-gold */
export function LanternIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 36" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="12" cy="2.5" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 9h10l-2-4.5H9L7 9Z" />
      <path d="M6 9h12l2 6-2 11H6L4 15l2-6Z" />
      <path d="M9.5 11.5h5l1 3.5-1 8h-5l-1-8 1-3.5Z" style={{ fill: "var(--color-gold)" }} />
      <path d="M12 11.5v11.5M8.6 15h6.8" fill="none" stroke="currentColor" strokeWidth="0.8" />
      <path d="M7 26h10l-2 3H9l-2-3Z" />
      <path d="M12 29v4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="12" cy="34" r="1.3" />
    </svg>
  );
}
