export const PRICING_CONFIG = {
  currency: 'INR',
  symbol: '₹',
  freeShippingThreshold: 2999,
  standardShippingFee: 149,
  gstRate: 0.05, // 5% GST included or calculated transparently
};

export function calculateOrderTotals({ subtotal, discount = 0 }) {
  const safeSubtotal = Math.max(0, Math.round(Number(subtotal) || 0));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, Math.round(Number(discount) || 0)));
  const discountedSubtotal = Math.max(0, safeSubtotal - safeDiscount);
  const shippingFee =
    discountedSubtotal === 0 || discountedSubtotal >= PRICING_CONFIG.freeShippingThreshold
      ? 0
      : PRICING_CONFIG.standardShippingFee;
  const taxAmount = Math.round(discountedSubtotal * PRICING_CONFIG.gstRate);
  const total = Math.max(0, discountedSubtotal + shippingFee + taxAmount);

  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    shippingFee,
    taxAmount,
    total,
  };
}
