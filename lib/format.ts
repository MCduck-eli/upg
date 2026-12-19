/** Formats a price as "3 450 000 so‘m". Locale-independent so SSR and client always match. */
export function formatUzs(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  return `${grouped}\u00a0so‘m`;
}
