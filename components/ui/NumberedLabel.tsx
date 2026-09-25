type NumberedLabelProps = {
  number: string;
  className?: string;
};

/** The recurring 01 / 02 / 03 micro-label motif used across menu highlights and craft steps. */
export function NumberedLabel({ number, className = "" }: NumberedLabelProps) {
  return (
    <span
      aria-hidden="true"
      className={`font-display text-sm tracking-[0.3em] text-gradient ${className}`}
    >
      {number}
    </span>
  );
}
