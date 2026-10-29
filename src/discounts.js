const CODES = { FIRSTCUP: 10, TEATIME: 15 };

// Returns the discount in KZT, rounded down to a whole tenge.
export function discountFor(code, subtotal) {
  if (!code) return 0;
  const percent = CODES[String(code).trim().toUpperCase()];
  if (!percent) throw new RangeError('This discount code does not exist.');
  return Math.floor((subtotal * percent) / 100);
}
