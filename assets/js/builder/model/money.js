/* Whole-cent arithmetic for the estimate. */
export function money(cents) {
  const whole = cents % 100 === 0;
  return `$${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}
/* Equal payments rounded down to the cent; the last one makes up the rest. */
export function split(cents, n) {
  const each = Math.floor(cents / n);
  return { each, last: cents - each * (n - 1) };
}
