// Promo codes are vendor-level: the shop sets one code and a percentage off the
// food subtotal. Kept pure so the maths is testable outside the checkout sheet.

export const normalizePromoCode = (code) => String(code ?? '').trim().toUpperCase();

export const isPromoValid = ({ code, shopCode }) => {
  const entered = normalizePromoCode(code);
  const expected = normalizePromoCode(shopCode);
  return Boolean(entered) && entered === expected;
};

export const promoDiscount = ({ subtotal, code, shopCode, percent }) => {
  if (!isPromoValid({ code, shopCode })) return 0;

  const rate = Math.min(Math.max(Number(percent) || 0, 0), 100);
  return Math.round(((Number(subtotal) || 0) * rate) / 100);
};
