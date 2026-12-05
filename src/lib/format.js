const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const money = (n) => (Number.isFinite(n) ? usd0.format(n) : "—");
export const moneyCents = (n) => (Number.isFinite(n) ? usd2.format(n) : "—");

/**
 * Compact currency ("$357K", "$1.2M"). Implemented by hand because
 * Intl compact notation differs between Node and browser ICU builds,
 * which would cause hydration mismatches.
 */
export function moneyCompact(n) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  const fmt = (v, unit) => `${sign}$${(Math.round(v * 10) / 10).toString()}${unit}`;
  if (abs >= 1e9) return fmt(abs / 1e9, "B");
  if (abs >= 1e6) return fmt(abs / 1e6, "M");
  if (abs >= 1e3) return fmt(abs / 1e3, "K");
  return usd0.format(n);
}

/** Formats a month count as "4 yr 2 mo". */
export function duration(months) {
  if (!Number.isFinite(months)) return "Never";
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  if (m === 0) return `${y} yr`;
  return `${y} yr ${m} mo`;
}
