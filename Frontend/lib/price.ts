/** Formats rupees for display, e.g. "₹650" or "₹10/pc". */
export function formatPrice(price: number, unit?: string | null) {
  const amount = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `₹${amount}${unit ? `/${unit}` : ""}`;
}
