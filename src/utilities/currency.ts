/**
 * Formats a numeric INR price using Indian locale grouping.
 */
export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`
}
