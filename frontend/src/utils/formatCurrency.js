export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price, originalPrice) {
  const p = Number(price) || 0;
  const orig = Number(originalPrice) || 0;
  if (!orig || orig <= p) return 0;
  return Math.round(((orig - p) / orig) * 100);
}
